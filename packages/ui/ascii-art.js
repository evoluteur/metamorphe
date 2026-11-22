import pkg from "../../package.json" with { type: "json" };

const asciiArt = `┌─┐┌┬┐┌─╴╶┬╴┌─┐┌┬┐┌─┐┌─┐┌─┐╷ ╷┌─╴    ╷   ╷ ╷╷
│├┘│││├╴  │ ├─┤││││ │├┬┘├─┘├─┤├╴    ┌┘   │ ││
└─╴╵ ╵└─╴ ╵ ╵ ╵╵ ╵└─┘╵└╴╵  ╵ ╵└─╴   ╵    └─┘╵
    v.${pkg.version}
`;

console.log(asciiArt);
