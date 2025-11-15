import { execSync } from "child_process";

try {
  execSync("curl -X POST -H 'Content-Type: application/json' --data '{\"jsonrpc\":\"2.0\",\"method\":\"web3_clientVersion\",\"params\":[],\"id\":1}' http://localhost:8545", {
    stdio: "ignore"
  });
  process.exit(0);
} catch {
  process.exit(1);
}

