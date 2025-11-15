import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const CONTRACT_NAME = "FinancialAnalysis";

// <root>/contract
const rel = "../contract";

// <root>/frontend/abi
const outdir = path.resolve("./abi");

if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir);
}

const dir = path.resolve(rel);
const dirname = path.basename(dir);

const line =
  "\n===================================================================\n";

if (!fs.existsSync(dir)) {
  console.error(
    `${line}Unable to locate ${rel}. Expecting <root>/contract${line}`
  );
  process.exit(1);
}

if (!fs.existsSync(outdir)) {
  console.error(`${line}Unable to locate ${outdir}.${line}`);
  process.exit(1);
}

const deploymentsDir = path.join(dir, "deployments");

function deployOnHardhatNode() {
  if (process.platform === "win32") {
    // Not supported on Windows
    return;
  }
  try {
    execSync(`./deploy-hardhat-node.sh`, {
      cwd: path.resolve("./scripts"),
      stdio: "inherit",
    });
  } catch (e) {
    console.error(`${line}Script execution failed: ${e}${line}`);
    process.exit(1);
  }
}

function readDeployment(chainName, chainId, contractName, optional) {
  const chainDeploymentDir = path.join(deploymentsDir, chainName);
  const contractFile = path.join(chainDeploymentDir, `${contractName}.json`);

  if (!fs.existsSync(chainDeploymentDir) && chainId === 31337) {
    // Try to auto-deploy the contract on hardhat node!
    deployOnHardhatNode();
  }

  if (!fs.existsSync(chainDeploymentDir) || !fs.existsSync(contractFile)) {
    if (!optional) {
      console.error(
        `${line}Unable to locate '${contractFile}'.\n\n1. Goto '${dirname}' directory\n2. Run 'npx hardhat deploy --network ${chainName}'.${line}`
      );
      process.exit(1);
    }
    // Silently skip if optional
    return undefined;
  }

  try {
    const jsonString = fs.readFileSync(contractFile, "utf-8");
    const obj = JSON.parse(jsonString);
    obj.chainId = chainId;
    return obj;
  } catch (error) {
    if (!optional) {
      console.error(
        `${line}Error reading deployment file '${contractFile}': ${error.message}${line}`
      );
      process.exit(1);
    }
    return undefined;
  }
}

// Try to read deployments - both are optional, but at least one must exist
const deployLocalhost = readDeployment("localhost", 31337, CONTRACT_NAME, true /* optional */);
const deploySepolia = readDeployment("sepolia", 11155111, CONTRACT_NAME, true /* optional */);

// Determine which ABI to use - prefer sepolia if available, fallback to localhost
let abi = deployLocalhost?.abi;
if (deploySepolia?.abi) {
  if (abi && JSON.stringify(abi) !== JSON.stringify(deploySepolia.abi)) {
    console.warn(
      `${line}Warning: ABI differs between localhost and sepolia. Using sepolia ABI.${line}`
    );
  }
  abi = deploySepolia.abi;
}

// If no deployment found, try to read ABI from compiled artifacts
if (!abi) {
  const artifactPath = path.join(dir, "artifacts", "contracts", `${CONTRACT_NAME}.sol`, `${CONTRACT_NAME}.json`);
  if (fs.existsSync(artifactPath)) {
    try {
      const artifactContent = fs.readFileSync(artifactPath, "utf-8");
      const artifact = JSON.parse(artifactContent);
      abi = artifact.abi;
      console.log(`\nUsing ABI from compiled artifact: ${artifactPath}`);
      console.log(`Note: No deployment found. Addresses will be empty.${line}`);
    } catch (error) {
      console.error(
        `${line}Error reading artifact file '${artifactPath}': ${error.message}${line}`
      );
      process.exit(1);
    }
  } else {
    console.error(
      `${line}No valid deployment found and artifact file not found at '${artifactPath}'.\n\nPlease either:\n1. Deploy the contract first: cd contract && npm run deploy\n2. Or compile the contract first: cd contract && npm run compile${line}`
    );
    process.exit(1);
  }
}


const tsCode = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: abi }, null, 2)} as const;
\n`;

// Build addresses object dynamically based on available deployments
const addresses = {};
if (deployLocalhost) {
  addresses["31337"] = {
    address: deployLocalhost.address,
    chainId: 31337,
    chainName: "hardhat"
  };
}
if (deploySepolia) {
  addresses["11155111"] = {
    address: deploySepolia.address,
    chainId: 11155111,
    chainName: "sepolia"
  };
}

const tsAddresses = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}Addresses = ${JSON.stringify(addresses, null, 2)};
`;

// Log deployment info
console.log(`\n=== Deployment Information ===`);
if (deployLocalhost) {
  console.log(`Localhost (31337): ${deployLocalhost.address}`);
}
if (deploySepolia) {
  console.log(`Sepolia (11155111): ${deploySepolia.address}`);
}
if (!deploySepolia) {
  console.log(`Sepolia (11155111): Not deployed (skipped)`);
}
console.log(`\n=== Generated Files ===`);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}ABI.ts`)}`);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}Addresses.ts`)}`);

fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}ABI.ts`), tsCode, "utf-8");
fs.writeFileSync(
  path.join(outdir, `${CONTRACT_NAME}Addresses.ts`),
  tsAddresses,
  "utf-8"
);

