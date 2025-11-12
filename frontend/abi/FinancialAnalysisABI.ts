
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const FinancialAnalysisABI = {
  "abi": [
    {
      "inputs": [],
      "name": "ZamaProtocolUnsupported",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "recordId1",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "recordId2",
          "type": "uint256"
        }
      ],
      "name": "compareRecords",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "savingRateChange",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "debtRatioChange",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investEffChange",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "finScoreChange",
          "type": "bytes32"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "confidentialProtocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "recordId",
          "type": "uint256"
        }
      ],
      "name": "getFinancialData",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "income",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "expenses",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "assets",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "liabilities",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investmentReturn",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "savingRate",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "debtRatio",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investEff",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "finScore",
          "type": "bytes32"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getLatestFinancialData",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "income",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "expenses",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "assets",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "liabilities",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investmentReturn",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "savingRate",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "debtRatio",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investEff",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "finScore",
          "type": "bytes32"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getRecordCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "externalEuint32",
          "name": "encIncome",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encExpenses",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encAssets",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encLiabilities",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encInvestmentReturn",
          "type": "bytes32"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        }
      ],
      "name": "uploadFinancialData",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "userFinancialData",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "income",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "expenses",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "assets",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "liabilities",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investmentReturn",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "savingRate",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "debtRatio",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "investEff",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "finScore",
          "type": "bytes32"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "userRecordCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;

