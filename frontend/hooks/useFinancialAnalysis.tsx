"use client";

import { ethers } from "ethers";
import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { FinancialAnalysisAddresses } from "@/abi/FinancialAnalysisAddresses";
import { FinancialAnalysisABI } from "@/abi/FinancialAnalysisABI";

export type ClearValueType = {
  handle: string;
  clear: string | bigint | boolean;
};

type FinancialAnalysisInfoType = {
  abi: typeof FinancialAnalysisABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getFinancialAnalysisByChainId(
  chainId: number | undefined
): FinancialAnalysisInfoType {
  if (!chainId) {
    return { abi: FinancialAnalysisABI.abi };
  }

  const entry =
    FinancialAnalysisAddresses[chainId.toString() as keyof typeof FinancialAnalysisAddresses] as
      | { address: string; chainId: number; chainName: string }
      | undefined;

  if (!entry) {
    return { abi: FinancialAnalysisABI.abi, chainId };
  }

  if (!entry.address || entry.address === ethers.ZeroAddress) {
    return { abi: FinancialAnalysisABI.abi, chainId };
  }

  return {
    address: entry.address as `0x${string}`,
    chainId: entry.chainId ?? chainId,
    chainName: entry.chainName,
    abi: FinancialAnalysisABI.abi,
  };
}

export const useFinancialAnalysis = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  const [message, setMessage] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [recordCount, setRecordCount] = useState<bigint | undefined>(undefined);
  
  const [latestData, setLatestData] = useState<{
    income?: ClearValueType;
    expenses?: ClearValueType;
    assets?: ClearValueType;
    liabilities?: ClearValueType;
    investmentReturn?: ClearValueType;
    savingRate?: ClearValueType;
    debtRatio?: ClearValueType;
    investEff?: ClearValueType;
    finScore?: ClearValueType;
    timestamp?: bigint;
  }>({});

  const contractRef = useRef<FinancialAnalysisInfoType | undefined>(undefined);
  const isUploadingRef = useRef<boolean>(false);
  const isDecryptingRef = useRef<boolean>(false);
  const isRefreshingRef = useRef<boolean>(false);

  const contract = useMemo(() => {
    const c = getFinancialAnalysisByChainId(chainId);
    contractRef.current = c;
    // Only show error message when chainId is defined and contract address is missing
    if (chainId !== undefined && !c.address) {
      setMessage(`FinancialAnalysis deployment not found for chainId=${chainId}.`);
    } else if (chainId === undefined || c.address) {
      // Clear message when chainId is undefined or address exists
      setMessage("");
    }
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!contract) {
      return undefined;
    }
    return (Boolean(contract.address) && contract.address !== ethers.ZeroAddress);
  }, [contract]);

  const canUpload = useMemo(() => {
    return contract.address && instance && ethersSigner && !isUploading;
  }, [contract.address, instance, ethersSigner, isUploading]);

  const refreshRecordCount = useCallback(() => {
    if (isRefreshingRef.current) {
      return;
    }

    if (!contractRef.current?.address || !ethersReadonlyProvider) {
      setRecordCount(undefined);
      return;
    }

    isRefreshingRef.current = true;
    setIsRefreshing(true);

    const contractInstance = new ethers.Contract(
      contractRef.current.address,
      contractRef.current.abi,
      ethersReadonlyProvider
    );

    contractInstance
      .getRecordCount()
      .then((count: bigint) => {
        if (sameChain.current(chainId)) {
          setRecordCount(count);
        }
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      })
      .catch((e: Error) => {
        setMessage("getRecordCount() call failed! error=" + e);
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersReadonlyProvider, sameChain, chainId]);

  useEffect(() => {
    refreshRecordCount();
  }, [refreshRecordCount]);

  const uploadFinancialData = useCallback(
    (income: number, expenses: number, assets: number, liabilities: number, investmentReturn: number) => {
      if (isUploadingRef.current || isRefreshingRef.current) {
        return;
      }

      if (!contract.address || !instance || !ethersSigner) {
        return;
      }

      const thisChainId = chainId;
      const thisContractAddress = contract.address;
      const thisEthersSigner = ethersSigner;
      const contractInstance = new ethers.Contract(
        thisContractAddress,
        contract.abi,
        thisEthersSigner
      );

      isUploadingRef.current = true;
      setIsUploading(true);
      setMessage("Encrypting financial data...");

      const run = async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));

        const isStale = () =>
          thisContractAddress !== contractRef.current?.address ||
          !sameChain.current(thisChainId) ||
          !sameSigner.current(thisEthersSigner);

        try {
          const input = instance.createEncryptedInput(
            thisContractAddress,
            thisEthersSigner.address
          );
          
          input.add32(income);
          input.add32(expenses);
          input.add32(assets);
          input.add32(liabilities);
          input.add32(investmentReturn);

          const enc = await input.encrypt();

          if (isStale()) {
            setMessage("Ignore upload");
            return;
          }

          setMessage("Uploading encrypted data...");

          // The contract expects 5 externalEuint32 parameters and one inputProof
          // All 5 values are encrypted together and share the same proof
          const tx: ethers.TransactionResponse = await contractInstance.uploadFinancialData(
            enc.handles[0],  // income
            enc.handles[1],  // expenses
            enc.handles[2],  // assets
            enc.handles[3],  // liabilities
            enc.handles[4],  // investmentReturn
            enc.inputProof   // shared proof for all inputs
          );

          setMessage(`Wait for tx:${tx.hash}...`);

          const receipt = await tx.wait();

          setMessage(`Upload completed status=${receipt?.status}`);

          if (isStale()) {
            setMessage("Ignore upload");
            return;
          }

          refreshRecordCount();
        } catch (e) {
          setMessage(`Upload failed! ${e}`);
        } finally {
          isUploadingRef.current = false;
          setIsUploading(false);
        }
      };

      run();
    },
    [
      ethersSigner,
      contract.address,
      contract.abi,
      instance,
      chainId,
      refreshRecordCount,
      sameChain,
      sameSigner,
    ]
  );

  const decryptLatestData = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) {
      return;
    }

    if (!contract.address || !instance || !ethersSigner || !recordCount || recordCount === BigInt(0)) {
      return;
    }

    const thisChainId = chainId;
    const thisContractAddress = contract.address;
    const thisEthersSigner = ethersSigner;
    // Create contract instance with signer (needed for FHEVM decryption signature later)
    // We use staticCall() to read values without sending a transaction
    const contractInstance = new ethers.Contract(
      thisContractAddress,
      contract.abi,
      ethersSigner
    );

    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("Fetching encrypted data...");

    const run = async () => {
      const isStale = () =>
        thisContractAddress !== contractRef.current?.address ||
        !sameChain.current(thisChainId) ||
        !sameSigner.current(thisEthersSigner);

      try {
        // Use staticCall to get return values without sending a transaction
        // Even though the function is nonpayable, we can use staticCall to read the values
        const result = await contractInstance.getLatestFinancialData.staticCall();
        
        // Result is an object with named properties, not an array
        const incomeHandle = result.income;
        const expensesHandle = result.expenses;
        const assetsHandle = result.assets;
        const liabilitiesHandle = result.liabilities;
        const investmentReturnHandle = result.investmentReturn;
        const savingRateHandle = result.savingRate;
        const debtRatioHandle = result.debtRatio;
        const investEffHandle = result.investEff;
        const finScoreHandle = result.finScore;
        const timestamp = result.timestamp;

        if (isStale()) {
          setMessage("Ignore decryption");
          return;
        }

        setMessage("Decrypting data...");

        const sig: FhevmDecryptionSignature | null =
          await FhevmDecryptionSignature.loadOrSign(
            instance,
            [thisContractAddress as `0x${string}`],
            thisEthersSigner,
            fhevmDecryptionSignatureStorage
          );

        if (!sig) {
          setMessage("Unable to build FHEVM decryption signature");
          return;
        }

        if (isStale()) {
          setMessage("Ignore decryption");
          return;
        }

        const handles = [
          { handle: incomeHandle, contractAddress: thisContractAddress },
          { handle: expensesHandle, contractAddress: thisContractAddress },
          { handle: assetsHandle, contractAddress: thisContractAddress },
          { handle: liabilitiesHandle, contractAddress: thisContractAddress },
          { handle: investmentReturnHandle, contractAddress: thisContractAddress },
          { handle: savingRateHandle, contractAddress: thisContractAddress },
          { handle: debtRatioHandle, contractAddress: thisContractAddress },
          { handle: investEffHandle, contractAddress: thisContractAddress },
          { handle: finScoreHandle, contractAddress: thisContractAddress },
        ];

        const decrypted = await instance.userDecrypt(
          handles,
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );

        if (isStale()) {
          setMessage("Ignore decryption");
          return;
        }

        setLatestData({
          income: { handle: incomeHandle, clear: decrypted[incomeHandle] },
          expenses: { handle: expensesHandle, clear: decrypted[expensesHandle] },
          assets: { handle: assetsHandle, clear: decrypted[assetsHandle] },
          liabilities: { handle: liabilitiesHandle, clear: decrypted[liabilitiesHandle] },
          investmentReturn: { handle: investmentReturnHandle, clear: decrypted[investmentReturnHandle] },
          savingRate: { handle: savingRateHandle, clear: decrypted[savingRateHandle] },
          debtRatio: { handle: debtRatioHandle, clear: decrypted[debtRatioHandle] },
          investEff: { handle: investEffHandle, clear: decrypted[investEffHandle] },
          finScore: { handle: finScoreHandle, clear: decrypted[finScoreHandle] },
          timestamp,
        });

        setMessage("Decryption completed!");
      } catch (e) {
        setMessage(`Decryption failed! ${e}`);
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };

    run();
  }, [
    fhevmDecryptionSignatureStorage,
    ethersSigner,
    contract.address,
    contract.abi,
    instance,
    chainId,
    recordCount,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  ]);

  return {
    contractAddress: contract.address,
    isDeployed,
    canUpload,
    uploadFinancialData,
    decryptLatestData,
    refreshRecordCount,
    message,
    isUploading,
    isDecrypting,
    isRefreshing,
    recordCount,
    latestData,
  };
};

