import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedFinancialAnalysis = await deploy("FinancialAnalysis", {
    from: deployer,
    log: true,
  });

  console.log(`FinancialAnalysis contract: `, deployedFinancialAnalysis.address);
};
export default func;
func.id = "deploy_financialAnalysis"; // id required to prevent reexecution
func.tags = ["FinancialAnalysis"];

