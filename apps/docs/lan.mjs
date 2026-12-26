// Serve only the production docs on one private IPv4 interface. Keep npm start local.
import { createServer } from "node:http";
import { BlockList } from "node:net";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";

const networks = new BlockList();
networks.addSubnet("10.0.0.0", 8);
networks.addSubnet("172.16.0.0", 12);
networks.addSubnet("192.168.0.0", 16);
const candidates = Object.values(networkInterfaces())
  .flat()
  .filter(
    (nic) =>
      nic?.family === "IPv4" && !nic.internal && nic.cidr && networks.check(nic.address),
  );
const selected = process.argv[2]
  ? candidates.find((nic) => nic.address === process.argv[2])
  : candidates.length === 1 && candidates[0];
if (!selected) {
  console.error("Select your Wi-Fi IPv4 address with npm run start:lan -- <address>");
  for (const nic of candidates) console.error(nic.address);
  process.exit(1);
}

const { address, cidr } = selected;
const port = 3210;
const clients = new BlockList();
clients.addSubnet(address, Number(cidr.split("/")[1]));
const host = `${address}:${port}`;
process.env.NODE_ENV = "production";
const { default: next } = await import("next");
const app = next({
  dev: false,
  dir: fileURLToPath(new URL(".", import.meta.url)),
  hostname: address,
  port,
});
await app.prepare();
const handle = app.getRequestHandler();

const server = createServer((req, res) => {
  if (!clients.check(req.socket.remoteAddress) || req.headers.host !== host) {
    res.writeHead(403).end();
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  handle(req, res);
});
server.listen(port, address, () => {
  console.log(
    `Docs: http://${host}/\nKeyboard (EN): http://${host}/keyboard#device\nKeyboard (KO): http://${host}/ko/keyboard#device\nStop with Ctrl+C.`,
  );
});
