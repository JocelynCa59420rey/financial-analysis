"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useInMemoryStorage } from "../hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "../hooks/metamask/useMetaMaskEthersSigner";
import { useFinancialAnalysis } from "@/hooks/useFinancialAnalysis";
import { useState } from "react";

export const FinancialAnalysisDemo = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const financialAnalysis = useFinancialAnalysis({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [income, setIncome] = useState<string>("10000");
  const [expenses, setExpenses] = useState<string>("7000");
  const [assets, setAssets] = useState<string>("50000");
  const [liabilities, setLiabilities] = useState<string>("20000");
  const [investmentReturn, setInvestmentReturn] = useState<string>("5000");

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center space-y-8 px-6 max-w-2xl">
          <div className="space-y-4">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Financial Insights
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Unlock the power of privacy-preserving financial analysis with blockchain technology
            </p>
          </div>
          
          <div className="bg-white rounded-3xl p-8 card-shadow-lg border border-gray-100">
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-full gradient-blue-green flex items-center justify-center">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
              
              <div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">Connect Your Wallet</h3>
                <p className="text-gray-600">
                  Connect your MetaMask wallet to start analyzing your financial data securely
                </p>
              </div>
              
              <button
                className="w-full py-4 px-6 rounded-2xl gradient-blue-green text-white font-semibold text-lg
                         transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95
                         focus:outline-none focus:ring-4 focus:ring-blue-300"
                onClick={connect}
              >
                Connect MetaMask
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white rounded-2xl p-4 card-shadow border border-gray-100">
              <div className="text-blue-600 font-bold text-2xl mb-1">🔒</div>
              <div className="text-sm font-medium text-gray-700">Fully Encrypted</div>
            </div>
            <div className="bg-white rounded-2xl p-4 card-shadow border border-gray-100">
              <div className="text-green-600 font-bold text-2xl mb-1">🛡️</div>
              <div className="text-sm font-medium text-gray-700">Privacy First</div>
            </div>
            <div className="bg-white rounded-2xl p-4 card-shadow border border-gray-100">
              <div className="text-blue-600 font-bold text-2xl mb-1">⚡</div>
              <div className="text-sm font-medium text-gray-700">Real-time Analysis</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Only show deployment error when chainId is defined and contract is not deployed
  if (chainId !== undefined && financialAnalysis.isDeployed === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
        <div className="max-w-2xl w-full bg-white rounded-3xl p-8 card-shadow-lg border-2 border-yellow-400">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-yellow-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Contract Not Deployed</h2>
              <p className="text-lg text-gray-600">
                The FinancialAnalysis contract is not deployed on chain <span className="font-mono font-semibold text-blue-600">{chainId}</span>
              </p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-yellow-800">
                Please deploy the contract first or switch to a supported network
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formatValue = (value: bigint | string | boolean | undefined, scale: number = 1000) => {
    if (value === undefined) return "N/A";
    if (typeof value === "boolean") return value.toString();
    const num = typeof value === "bigint" ? Number(value) : Number(value);
    if (isNaN(num)) return "N/A";
    return (num / scale).toFixed(2);
  };

  const calculateSavingRate = () => {
    const income = financialAnalysis.latestData.income?.clear;
    const expenses = financialAnalysis.latestData.expenses?.clear;
    if (income === undefined || expenses === undefined) return "N/A";
    const incomeNum = typeof income === "bigint" ? Number(income) : Number(income);
    const expensesNum = typeof expenses === "bigint" ? Number(expenses) : Number(expenses);
    if (isNaN(incomeNum) || isNaN(expensesNum) || incomeNum === 0) return "N/A";
    const actualIncome = incomeNum / 1000;
    const actualExpenses = expensesNum / 1000;
    return ((actualIncome - actualExpenses) / actualIncome * 100).toFixed(2);
  };

  const calculateDebtRatio = () => {
    const liabilities = financialAnalysis.latestData.liabilities?.clear;
    const assets = financialAnalysis.latestData.assets?.clear;
    if (liabilities === undefined || assets === undefined) return "N/A";
    const liabilitiesNum = typeof liabilities === "bigint" ? Number(liabilities) : Number(liabilities);
    const assetsNum = typeof assets === "bigint" ? Number(assets) : Number(assets);
    if (isNaN(liabilitiesNum) || isNaN(assetsNum) || assetsNum === 0) return "N/A";
    const actualLiabilities = liabilitiesNum / 1000;
    const actualAssets = assetsNum / 1000;
    return (actualLiabilities / actualAssets * 100).toFixed(2);
  };

  const calculateInvestmentEfficiency = () => {
    const investmentReturn = financialAnalysis.latestData.investmentReturn?.clear;
    const assets = financialAnalysis.latestData.assets?.clear;
    if (investmentReturn === undefined || assets === undefined) return "N/A";
    const investmentReturnNum = typeof investmentReturn === "bigint" ? Number(investmentReturn) : Number(investmentReturn);
    const assetsNum = typeof assets === "bigint" ? Number(assets) : Number(assets);
    if (isNaN(investmentReturnNum) || isNaN(assetsNum) || assetsNum === 0) return "N/A";
    const actualInvestmentReturn = investmentReturnNum / 1000;
    const actualAssets = assetsNum / 1000;
    return (actualInvestmentReturn / actualAssets * 100).toFixed(2);
  };

  const calculateFinancialScore = () => {
    const savingRateStr = calculateSavingRate();
    const debtRatioStr = calculateDebtRatio();
    const investEffStr = calculateInvestmentEfficiency();
    
    if (savingRateStr === "N/A" || debtRatioStr === "N/A" || investEffStr === "N/A") {
      return "N/A";
    }

    const savingRate = parseFloat(savingRateStr) / 100;
    const debtRatio = parseFloat(debtRatioStr) / 100;
    const investEff = parseFloat(investEffStr) / 100;

    const W1 = 0.4;
    const W2 = 0.4;
    const W3 = 0.2;

    const score = W1 * savingRate + W2 * (1 - debtRatio) + W3 * investEff;
    return (score * 100).toFixed(2);
  };

  const getScoreColor = (score: string) => {
    if (score === "N/A") return "text-gray-400";
    const numScore = parseFloat(score);
    if (numScore >= 70) return "text-green-600";
    if (numScore >= 40) return "text-yellow-600";
    return "text-blue-600";
  };

  const getScoreMessage = (score: string) => {
    if (score === "N/A") return "Upload and decrypt data to see your score";
    const numScore = parseFloat(score);
    if (numScore >= 70) return "Excellent! Your financial health is strong 🎉";
    if (numScore >= 40) return "Good! There's room for improvement 💪";
    return "Needs attention! Consider reviewing your finances 📊";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <div className="gradient-blue-green text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Financial Insights</h1>
              <p className="text-blue-100 text-lg">Privacy-Preserving Personal Finance Analysis</p>
            </div>
            <div className="hidden md:flex items-center space-x-4 bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-3">
              <div className="text-right">
                <div className="text-xs text-blue-100">Connected Account</div>
                <div className="font-mono text-sm">{accounts?.[0]?.slice(0, 6)}...{accounts?.[0]?.slice(-4)}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Connection Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 card-shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Network Chain ID</span>
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{chainId || "N/A"}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 card-shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Records</span>
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{financialAnalysis.recordCount?.toString() || "0"}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 card-shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Contract Status</span>
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-semibold text-green-600">Connected</p>
            <p className="text-xs text-gray-500 truncate mt-1 font-mono">{financialAnalysis.contractAddress || "N/A"}</p>
          </div>
        </div>

        {/* Financial Score Card */}
        {financialAnalysis.latestData && Object.keys(financialAnalysis.latestData).length > 0 && (
          <div className="bg-white rounded-3xl p-8 card-shadow-lg border border-gray-100">
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full gradient-blue-green">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-gray-600 text-lg font-medium mb-2">Your Financial Health Score</h2>
                <p className={`text-7xl font-bold ${getScoreColor(calculateFinancialScore())}`}>
                  {calculateFinancialScore()}
                </p>
                <p className="text-gray-600 text-lg mt-4">{getScoreMessage(calculateFinancialScore())}</p>
              </div>
              
              {/* Score Explanation */}
              <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 text-left">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  How Your Score is Calculated
                </h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <p className="leading-relaxed">
                    Your Financial Health Score is computed by the smart contract using a weighted formula that combines three key metrics:
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start">
                      <span className="font-semibold text-blue-600 mr-2">40%</span>
                      <span><strong>Saving Rate</strong> - measures your ability to save from your income</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-semibold text-green-600 mr-2">40%</span>
                      <span><strong>Debt Management</strong> - evaluates how well you manage liabilities relative to assets</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-semibold text-purple-600 mr-2">20%</span>
                      <span><strong>Investment Efficiency</strong> - assesses your investment returns relative to total assets</span>
                    </li>
                  </ul>
                  <p className="mt-3 text-xs text-gray-600 italic">
                    Formula: Score = 0.4 × Saving Rate + 0.4 × (1 - Debt Ratio) + 0.2 × Investment Efficiency
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Data Card */}
          <div className="bg-white rounded-3xl p-8 card-shadow-lg border border-gray-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-xl gradient-blue flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Upload Financial Data</h2>
                <p className="text-sm text-gray-600">All data is encrypted before submission</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">💰 Income</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-800 font-medium"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    placeholder="Enter income"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">💸 Expenses</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-800 font-medium"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    placeholder="Enter expenses"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">🏦 Assets</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800 font-medium"
                    value={assets}
                    onChange={(e) => setAssets(e.target.value)}
                    placeholder="Enter assets"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">💳 Liabilities</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800 font-medium"
                    value={liabilities}
                    onChange={(e) => setLiabilities(e.target.value)}
                    placeholder="Enter liabilities"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">📈 Investment Return</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800 font-medium"
                    value={investmentReturn}
                    onChange={(e) => setInvestmentReturn(e.target.value)}
                    placeholder="Enter investment return"
                  />
                </div>
              </div>

              <button
                className="w-full py-4 px-6 rounded-xl gradient-blue text-white font-semibold text-lg
                         transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95
                         focus:outline-none focus:ring-4 focus:ring-blue-300
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                disabled={!financialAnalysis.canUpload}
                onClick={() => {
                  financialAnalysis.uploadFinancialData(
                    parseInt(income) || 0,
                    parseInt(expenses) || 0,
                    parseInt(assets) || 0,
                    parseInt(liabilities) || 0,
                    parseInt(investmentReturn) || 0
                  );
                }}
              >
                {financialAnalysis.isUploading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Encrypting & Uploading...</span>
                  </span>
                ) : (
                  "🔒 Upload Encrypted Data"
                )}
              </button>
            </div>
          </div>

          {/* Decrypt Data Card */}
          <div className="bg-white rounded-3xl p-8 card-shadow-lg border border-gray-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-xl gradient-green flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Analyze Your Data</h2>
                <p className="text-sm text-gray-600">Decrypt and view your financial insights</p>
              </div>
            </div>

            <div className="space-y-6">
              <button
                className="w-full py-4 px-6 rounded-xl gradient-green text-white font-semibold text-lg
                         transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95
                         focus:outline-none focus:ring-4 focus:ring-green-300
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                disabled={!financialAnalysis.recordCount || financialAnalysis.recordCount === BigInt(0) || financialAnalysis.isDecrypting}
                onClick={financialAnalysis.decryptLatestData}
              >
                {financialAnalysis.isDecrypting ? (
                  <span className="flex items-center justify-center space-x-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Decrypting...</span>
                  </span>
                ) : (
                  "🔓 Decrypt & Analyze Data"
                )}
              </button>

              {financialAnalysis.latestData && Object.keys(financialAnalysis.latestData).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Financial Metrics</h3>
                  
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm text-blue-700 font-medium">Saving Rate</p>
                        <p className="text-xs text-blue-600 mt-1">How much you save vs earn</p>
                      </div>
                      <p className="text-3xl font-bold text-blue-600">{calculateSavingRate()}%</p>
                    </div>
                    <div className="text-xs text-gray-600 bg-white/70 rounded-lg p-2 mt-2">
                      <p className="font-medium mb-1">📊 Calculation:</p>
                      <p className="font-mono text-xs">Saving Rate = (Income - Expenses) / Income × 100%</p>
                      <p className="mt-1"><strong>Recommended:</strong> Above 20% is good, 30%+ is excellent</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm text-green-700 font-medium">Debt Ratio</p>
                        <p className="text-xs text-green-600 mt-1">Liabilities vs total assets</p>
                      </div>
                      <p className="text-3xl font-bold text-green-600">{calculateDebtRatio()}%</p>
                    </div>
                    <div className="text-xs text-gray-600 bg-white/70 rounded-lg p-2 mt-2">
                      <p className="font-medium mb-1">📊 Calculation:</p>
                      <p className="font-mono text-xs">Debt Ratio = Liabilities / Assets × 100%</p>
                      <p className="mt-1"><strong>Recommended:</strong> Below 30% is healthy, under 50% is acceptable</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm text-purple-700 font-medium">Investment Efficiency</p>
                        <p className="text-xs text-purple-600 mt-1">Return on investment</p>
                      </div>
                      <p className="text-3xl font-bold text-purple-600">{calculateInvestmentEfficiency()}%</p>
                    </div>
                    <div className="text-xs text-gray-600 bg-white/70 rounded-lg p-2 mt-2">
                      <p className="font-medium mb-1">📊 Calculation:</p>
                      <p className="font-mono text-xs">Investment Efficiency = Investment Return / Assets × 100%</p>
                      <p className="mt-1"><strong>Recommended:</strong> 5-10% is good, higher returns indicate better investment performance</p>
                    </div>
                  </div>
                </div>
              )}

              {(!financialAnalysis.latestData || Object.keys(financialAnalysis.latestData).length === 0) && (
                <div className="bg-gray-50 rounded-xl p-6 text-center border-2 border-dashed border-gray-300">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="text-gray-600 font-medium">No data decrypted yet</p>
                  <p className="text-sm text-gray-500 mt-1">Upload and decrypt data to see insights</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-white rounded-2xl p-6 card-shadow border border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-green-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-600">System Status</p>
                <p className="font-semibold text-gray-800">{financialAnalysis.message || "Ready for operations"}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div>
                <p className="text-xs text-gray-500">FHEVM Status</p>
                <p className="text-sm font-semibold text-gray-700">{fhevmStatus}</p>
              </div>
              {fhevmError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                  <p className="text-sm text-red-600 font-medium">Error: {fhevmError.message}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Information & Footer */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* How It Works Section */}
        <div className="bg-white rounded-2xl p-6 card-shadow border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            How Smart Contract Computations Work
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Data Encryption</h4>
                  <p className="text-sm text-gray-600">Your financial data (income, expenses, assets, liabilities, investment returns) is encrypted on your device before being sent to the blockchain.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-green-600 font-bold">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Homomorphic Computation</h4>
                  <p className="text-sm text-gray-600">The smart contract performs calculations directly on encrypted data without ever decrypting it, using Fully Homomorphic Encryption (FHE).</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-600 font-bold">3</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Encrypted Results</h4>
                  <p className="text-sm text-gray-600">All calculations (ratios and financial score) remain encrypted on-chain. The results are stored securely without revealing sensitive information.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">4</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Authorized Decryption</h4>
                  <p className="text-sm text-gray-600">Only you, as the data owner, can request decryption through the oracle service to view your personalized financial insights.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
