// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Financial Analysis Contract
/// @notice A privacy-preserving personal financial analysis platform using FHEVM
/// @dev All financial data is encrypted and calculations are performed on encrypted data
contract FinancialAnalysis is ZamaEthereumConfig {
    // Financial data structure for each user
    struct FinancialData {
        euint32 income;           // Encrypted income
        euint32 expenses;         // Encrypted expenses
        euint32 assets;           // Encrypted assets
        euint32 liabilities;      // Encrypted liabilities
        euint32 investmentReturn; // Encrypted investment return
        euint32 savingRate;       // Encrypted saving rate = (income - expenses) / income
        euint32 debtRatio;        // Encrypted debt ratio = liabilities / assets
        euint32 investEff;        // Encrypted investment efficiency = investment_return / assets
        euint32 finScore;         // Encrypted financial score
        uint256 timestamp;        // Timestamp of the data
    }

    // Mapping from user address to their financial records (indexed by record ID)
    mapping(address => mapping(uint256 => FinancialData)) public userFinancialData;
    
    // Mapping from user address to their record count
    mapping(address => uint256) public userRecordCount;

    // Weight constants for financial score calculation (scaled by 1000 to avoid decimals)
    // fin_score = w1*saving_rate + w2*(1 - debt_ratio) + w3*invest_eff
    uint32 private constant W1 = 400; // Weight for saving rate (40%)
    uint32 private constant W2 = 400; // Weight for inverse debt ratio (40%)
    uint32 private constant W3 = 200; // Weight for investment efficiency (20%)
    uint32 private constant SCALE = 1000; // Scale factor for calculations
    
    // Normalization base values for relative calculations
    // Since FHEVM doesn't support division between encrypted values (enc(a) / enc(b)),
    // we use a normalization approach: calculate relative indicators using fixed denominators
    // The actual ratios can be computed client-side using the stored encrypted values
    // These values represent typical maximums for normalization
    uint32 private constant NORMALIZATION_BASE = 1000000; // Base for normalization (1M)

    /// @notice Upload encrypted financial data
    /// @param encIncome Encrypted income value
    /// @param encExpenses Encrypted expenses value
    /// @param encAssets Encrypted assets value
    /// @param encLiabilities Encrypted liabilities value
    /// @param encInvestmentReturn Encrypted investment return value
    /// @param inputProof Proof for all encrypted inputs
    function uploadFinancialData(
        externalEuint32 encIncome,
        externalEuint32 encExpenses,
        externalEuint32 encAssets,
        externalEuint32 encLiabilities,
        externalEuint32 encInvestmentReturn,
        bytes calldata inputProof
    ) external {
        // Convert external encrypted values to internal euint32
        euint32 income = FHE.fromExternal(encIncome, inputProof);
        euint32 expenses = FHE.fromExternal(encExpenses, inputProof);
        euint32 assets = FHE.fromExternal(encAssets, inputProof);
        euint32 liabilities = FHE.fromExternal(encLiabilities, inputProof);
        euint32 investmentReturn = FHE.fromExternal(encInvestmentReturn, inputProof);

        // Calculate financial metrics on encrypted data
        euint32 savingRate = calculateSavingRate(income, expenses);
        euint32 debtRatio = calculateDebtRatio(liabilities, assets);
        euint32 investEff = calculateInvestmentEfficiency(investmentReturn, assets);

        // Calculate financial score
        euint32 finScore = calculateFinancialScore(savingRate, debtRatio, investEff);

        // Get the next record index for this user
        uint256 recordId = userRecordCount[msg.sender];

        // Store the financial data
        userFinancialData[msg.sender][recordId] = FinancialData({
            income: income,
            expenses: expenses,
            assets: assets,
            liabilities: liabilities,
            investmentReturn: investmentReturn,
            savingRate: savingRate,
            debtRatio: debtRatio,
            investEff: investEff,
            finScore: finScore,
            timestamp: block.timestamp
        });

        // Increment record count
        userRecordCount[msg.sender]++;

        // Allow contract and user to access the encrypted values
        FHE.allowThis(income);
        FHE.allow(income, msg.sender);
        FHE.allowThis(expenses);
        FHE.allow(expenses, msg.sender);
        FHE.allowThis(assets);
        FHE.allow(assets, msg.sender);
        FHE.allowThis(liabilities);
        FHE.allow(liabilities, msg.sender);
        FHE.allowThis(investmentReturn);
        FHE.allow(investmentReturn, msg.sender);
        FHE.allowThis(savingRate);
        FHE.allow(savingRate, msg.sender);
        FHE.allowThis(debtRatio);
        FHE.allow(debtRatio, msg.sender);
        FHE.allowThis(investEff);
        FHE.allow(investEff, msg.sender);
        FHE.allowThis(finScore);
        FHE.allow(finScore, msg.sender);
    }

    /// @notice Calculate saving rate: (income - expenses) / income
    /// @param income Encrypted income
    /// @param expenses Encrypted expenses
    /// @return Encrypted saving rate indicator (scaled by 1000)
    /// @dev Algorithm: Since FHEVM doesn't support enc(a) / enc(b),
    ///      we compute: saving_rate_indicator = (income - expenses) * SCALE / NORMALIZATION_BASE
    ///      This gives a normalized indicator proportional to savings.
    ///      The actual saving_rate = (income - expenses) / income can be computed client-side
    ///      by: actual_rate = indicator * NORMALIZATION_BASE / (income * SCALE)
    ///      For contract scoring, we use the indicator which correlates with the actual rate.
    function calculateSavingRate(euint32 income, euint32 expenses) internal returns (euint32) {
        // Calculate savings amount: (income - expenses)
        euint32 savings = FHE.sub(income, expenses);
        
        // Calculate normalized saving rate indicator:
        // savings * SCALE / NORMALIZATION_BASE
        // This indicator is proportional to the actual saving rate
        // The relationship: indicator ≈ actual_saving_rate * (income / NORMALIZATION_BASE)
        euint32 savingRateIndicator = FHE.div(FHE.mul(savings, SCALE), NORMALIZATION_BASE);
        
        return savingRateIndicator;
    }

    /// @notice Calculate debt ratio indicator (liabilities / assets ratio computed client-side)
    /// @param liabilities Encrypted liabilities
    /// @return Encrypted debt ratio indicator (scaled by 1000)
    /// @dev Algorithm: Since FHEVM doesn't support enc(a) / enc(b),
    ///      we compute: debt_ratio_indicator = liabilities * SCALE / NORMALIZATION_BASE
    ///      This gives a normalized indicator proportional to debt ratio.
    ///      The actual debt_ratio = liabilities / assets can be computed client-side
    ///      by: actual_ratio = indicator * NORMALIZATION_BASE / (assets * SCALE)
    ///      For contract scoring, we use the indicator which correlates with the actual ratio.
    function calculateDebtRatio(euint32 liabilities, euint32 /* assets */) internal returns (euint32) {
        // Calculate normalized debt ratio indicator:
        // liabilities * SCALE / NORMALIZATION_BASE
        // This indicator is proportional to the actual debt ratio
        // The relationship: indicator ≈ actual_debt_ratio * (assets / NORMALIZATION_BASE)
        euint32 debtRatioIndicator = FHE.div(FHE.mul(liabilities, SCALE), NORMALIZATION_BASE);
        
        return debtRatioIndicator;
    }

    /// @notice Calculate investment efficiency indicator (investment_return / assets ratio computed client-side)
    /// @param investmentReturn Encrypted investment return
    /// @return Encrypted investment efficiency indicator (scaled by 1000)
    /// @dev Algorithm: Since FHEVM doesn't support enc(a) / enc(b),
    ///      we compute: invest_eff_indicator = investment_return * SCALE / NORMALIZATION_BASE
    ///      This gives a normalized indicator proportional to investment efficiency.
    ///      The actual invest_eff = investment_return / assets can be computed client-side
    ///      by: actual_eff = indicator * NORMALIZATION_BASE / (assets * SCALE)
    ///      For contract scoring, we use the indicator which correlates with the actual efficiency.
    function calculateInvestmentEfficiency(euint32 investmentReturn, euint32 /* assets */) internal returns (euint32) {
        // Calculate normalized investment efficiency indicator:
        // investment_return * SCALE / NORMALIZATION_BASE
        // This indicator is proportional to the actual investment efficiency
        // The relationship: indicator ≈ actual_invest_eff * (assets / NORMALIZATION_BASE)
        euint32 investEffIndicator = FHE.div(FHE.mul(investmentReturn, SCALE), NORMALIZATION_BASE);
        
        return investEffIndicator;
    }

    /// @notice Calculate financial score: w1*saving_rate + w2*(1 - debt_ratio) + w3*invest_eff
    /// @param savingRate Encrypted saving rate indicator
    /// @param debtRatio Encrypted debt ratio indicator
    /// @param investEff Encrypted investment efficiency indicator
    /// @return Encrypted financial score
    /// @dev Algorithm: Since we use indicators instead of actual ratios,
    ///      we compute: fin_score = w1*saving_rate_indicator + w2*(SCALE - debt_ratio_indicator) + w3*invest_eff_indicator
    ///      This gives a score that correlates with the actual financial score.
    ///      The actual score can be computed client-side using the stored encrypted values.
    function calculateFinancialScore(
        euint32 savingRate,
        euint32 debtRatio,
        euint32 investEff
    ) internal returns (euint32) {
        // Calculate inverse debt ratio indicator: (SCALE - debt_ratio_indicator)
        // Since debt_ratio_indicator is proportional to actual debt_ratio,
        // (SCALE - debt_ratio_indicator) is proportional to (1 - actual_debt_ratio)
        euint32 scaledMax = FHE.asEuint32(SCALE);
        euint32 inverseDebtRatio = FHE.sub(scaledMax, debtRatio);

        // Calculate weighted components according to the formula:
        // fin_score = w1*saving_rate + w2*(1 - debt_ratio) + w3*invest_eff
        // w1 * saving_rate_indicator
        euint32 component1 = FHE.mul(savingRate, FHE.asEuint32(W1));
        
        // w2 * (1 - debt_ratio_indicator), which is proportional to (1 - actual_debt_ratio)
        euint32 component2 = FHE.mul(inverseDebtRatio, FHE.asEuint32(W2));
        
        // w3 * invest_eff_indicator
        euint32 component3 = FHE.mul(investEff, FHE.asEuint32(W3));

        // Sum all weighted components
        euint32 sum = FHE.add(component1, component2);
        sum = FHE.add(sum, component3);

        // Divide by SCALE to normalize the final score
        // This gives a score in the range [0, SCALE] (approximately)
        return FHE.div(sum, SCALE);
    }

    /// @notice Get financial data for a specific record
    /// @param recordId Record ID to retrieve
    /// @return income Encrypted income
    /// @return expenses Encrypted expenses
    /// @return assets Encrypted assets
    /// @return liabilities Encrypted liabilities
    /// @return investmentReturn Encrypted investment return
    /// @return savingRate Encrypted saving rate
    /// @return debtRatio Encrypted debt ratio
    /// @return investEff Encrypted investment efficiency
    /// @return finScore Encrypted financial score
    /// @return timestamp Timestamp of the record
    function getFinancialData(uint256 recordId) external returns (
        euint32 income,
        euint32 expenses,
        euint32 assets,
        euint32 liabilities,
        euint32 investmentReturn,
        euint32 savingRate,
        euint32 debtRatio,
        euint32 investEff,
        euint32 finScore,
        uint256 timestamp
    ) {
        require(recordId < userRecordCount[msg.sender], "Record does not exist");
        FinancialData memory data = userFinancialData[msg.sender][recordId];
        return (
            data.income,
            data.expenses,
            data.assets,
            data.liabilities,
            data.investmentReturn,
            data.savingRate,
            data.debtRatio,
            data.investEff,
            data.finScore,
            data.timestamp
        );
    }

    /// @notice Get the latest financial data
    /// @return income Encrypted income
    /// @return expenses Encrypted expenses
    /// @return assets Encrypted assets
    /// @return liabilities Encrypted liabilities
    /// @return investmentReturn Encrypted investment return
    /// @return savingRate Encrypted saving rate
    /// @return debtRatio Encrypted debt ratio
    /// @return investEff Encrypted investment efficiency
    /// @return finScore Encrypted financial score
    /// @return timestamp Timestamp of the record
    function getLatestFinancialData() external returns (
        euint32 income,
        euint32 expenses,
        euint32 assets,
        euint32 liabilities,
        euint32 investmentReturn,
        euint32 savingRate,
        euint32 debtRatio,
        euint32 investEff,
        euint32 finScore,
        uint256 timestamp
    ) {
        uint256 recordCount = userRecordCount[msg.sender];
        require(recordCount > 0, "No records found");
        uint256 recordId = recordCount - 1;
        require(recordId < userRecordCount[msg.sender], "Record does not exist");
        FinancialData memory data = userFinancialData[msg.sender][recordId];
        return (
            data.income,
            data.expenses,
            data.assets,
            data.liabilities,
            data.investmentReturn,
            data.savingRate,
            data.debtRatio,
            data.investEff,
            data.finScore,
            data.timestamp
        );
    }

    /// @notice Get the number of records for the caller
    /// @return Number of records
    function getRecordCount() external view returns (uint256) {
        return userRecordCount[msg.sender];
    }

    /// @notice Compare two records and calculate trends (encrypted differences)
    /// @param recordId1 First record ID
    /// @param recordId2 Second record ID
    /// @return savingRateChange Encrypted change in saving rate
    /// @return debtRatioChange Encrypted change in debt ratio
    /// @return investEffChange Encrypted change in investment efficiency
    /// @return finScoreChange Encrypted change in financial score
    function compareRecords(uint256 recordId1, uint256 recordId2) external returns (
        euint32 savingRateChange,
        euint32 debtRatioChange,
        euint32 investEffChange,
        euint32 finScoreChange
    ) {
        require(recordId1 < userRecordCount[msg.sender], "Record 1 does not exist");
        require(recordId2 < userRecordCount[msg.sender], "Record 2 does not exist");
        
        FinancialData memory data1 = userFinancialData[msg.sender][recordId1];
        FinancialData memory data2 = userFinancialData[msg.sender][recordId2];

        // Calculate encrypted differences
        savingRateChange = FHE.sub(data2.savingRate, data1.savingRate);
        debtRatioChange = FHE.sub(data2.debtRatio, data1.debtRatio);
        investEffChange = FHE.sub(data2.investEff, data1.investEff);
        finScoreChange = FHE.sub(data2.finScore, data1.finScore);

        // Allow contract and user to access the encrypted values
        FHE.allowThis(savingRateChange);
        FHE.allow(savingRateChange, msg.sender);
        FHE.allowThis(debtRatioChange);
        FHE.allow(debtRatioChange, msg.sender);
        FHE.allowThis(investEffChange);
        FHE.allow(investEffChange, msg.sender);
        FHE.allowThis(finScoreChange);
        FHE.allow(finScoreChange, msg.sender);
    }
}

