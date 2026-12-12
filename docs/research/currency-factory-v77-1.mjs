// V77.1 research-only manifest validator and executable synthetic vectors.
// No imports, I/O, registry mutation, monetary effects, or authority verification.
export function validateManifest(wire, knownIds) {
  const deny = code => Object.freeze({ status: "rejected", code, monetaryEffects: false });
  const label = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
  const scoped = v => typeof v === "string" && v.length <= 32 && label.test(v);
  const research = v => scoped(v) && (v === "research" || v.startsWith("research-"));
  const idOk = v => typeof v === "string" && v.split(":").length === 2 && research(v.split(":")[0]) && scoped(v.split(":")[1]);
  const digestOk = v => typeof v === "string" && /^[0-9a-f]{64}$/.test(v) && !/^0+$/.test(v);
  if (typeof wire !== "string" || wire.length > 4096 || !/^[\x20-\x7e]+$/.test(wire)) return deny("MANIFEST_WIRE");
  let m;
  try { m = JSON.parse(wire); } catch { return deny("MANIFEST_WIRE"); }
  if (!Array.isArray(m) || m.length !== 18 || m.some(x => x !== null && typeof x !== "string" && typeof x !== "number")) return deny("MANIFEST_SCHEMA");
  if (JSON.stringify(m) !== wire) return deny("MANIFEST_CANONICAL");
  const [profile, network, namespace, id, name, symbol, owner, precision, cap, governance, issuance, retirement, consent, interoperability, remedy, revision, activation, backing] = m;
  if (profile !== "aift.currency.research.v1") return deny("MANIFEST_PROFILE");
  if (!research(network) || !scoped(namespace) || !scoped(owner) || id !== `${network}:${namespace}`) return deny("MANIFEST_ID");
  const reserved = ["aift", "federation", "aethercoin", "aether-coin", "biozoe", "biozoe-coin", "redshift", "redshift-coin", "atc", "rsc", "icon", "sing", "fractalcoin", "emergence"];
  if (reserved.some(r => namespace === r || namespace.startsWith(r + "-"))) return deny("MANIFEST_RESERVED");
  if (typeof name !== "string" || !/^[A-Za-z0-9][A-Za-z0-9 -]{0,63}$/.test(name) || name.trim() !== name || typeof symbol !== "string" || !/^[A-Z][A-Z0-9]{1,9}$/.test(symbol)) return deny("MANIFEST_DISPLAY");
  const compact = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (reserved.some(r => compact === r.replaceAll("-", "")) || ["ATC", "RSC", "ICON", "SING", "BIOZ", "AIFT"].includes(symbol)) return deny("MANIFEST_RESERVED");
  if (!Number.isSafeInteger(precision) || precision < 0 || precision > 18 || (cap !== null && (typeof cap !== "string" || !/^(0|[1-9][0-9]{0,38})$/.test(cap)))) return deny("MANIFEST_DENOMINATION");
  if (![governance, issuance, retirement, consent, interoperability, remedy].every(digestOk) || !Number.isSafeInteger(revision) || revision !== 1) return deny("MANIFEST_POLICY");
  if (activation !== "RESEARCH" || backing !== "NONE") return deny("MANIFEST_EFFECT");
  if (!Array.isArray(knownIds) || knownIds.length > 1024 || !Array.from(knownIds).every(idOk) || new Set(knownIds).size !== knownIds.length) return deny("MANIFEST_REGISTRY");
  if (knownIds.includes(id)) return deny("MANIFEST_COLLISION");
  return Object.freeze({ status: "validated-research", code: "MANIFEST_OK", currencyId: id, policyRevision: revision, monetaryEffects: false, registryEffects: false, authorityVerified: false });
}

export function runManifestVectors() {
  const fixture = ["aift.currency.research.v1","research","orchard","research:orchard","Orchard Credit","ORC","orchard-circle",6,null,...Array.from({length:6},(_,i)=>(i+1).toString(16).repeat(64)),1,"RESEARCH","NONE"];
  const wire = JSON.stringify(fixture);
  const alter = (i,v) => { const a = fixture.slice(); a[i] = v; return JSON.stringify(a); };
  const pair = (namespace, id) => { const a = fixture.slice(); a[2] = namespace; a[3] = id; return JSON.stringify(a); };
  const cases = [
    ["uncapped synthetic manifest",wire,[],"MANIFEST_OK"],
    ["finite integer cap",alter(8,"100000"),[],"MANIFEST_OK"],
    ["different registry entry",wire,["research:other"],"MANIFEST_OK"],
    ["collision",wire,["research:orchard"],"MANIFEST_COLLISION"],
    ["duplicate registry input",wire,["research:other","research:other"],"MANIFEST_REGISTRY"],
    ["missing registry",wire,undefined,"MANIFEST_REGISTRY"],
    ["sparse registry",wire,Array(1),"MANIFEST_REGISTRY"],
    ["registry bound",wire,Array.from({length:1025},(_,i)=>"research:entry-"+i),"MANIFEST_REGISTRY"],
    ["same namespace different research network",wire,["research-other:orchard"],"MANIFEST_OK"],
    ["malformed registry",wire,["other"],"MANIFEST_REGISTRY"],
    ["nonresearch registry",wire,["main:other"],"MANIFEST_REGISTRY"],
    ["malformed JSON","[",[],"MANIFEST_WIRE"],
    ["oversized input","x".repeat(4097),[],"MANIFEST_WIRE"],
    ["non-ASCII input",alter(4,"Orchárd"),[],"MANIFEST_WIRE"],
    ["noncanonical whitespace"," "+wire,[],"MANIFEST_CANONICAL"],
    ["noncanonical exponent",wire.replace(",6,null",",6e0,null"),[],"MANIFEST_CANONICAL"],
    ["unknown field",JSON.stringify([...fixture,"mint"]),[],"MANIFEST_SCHEMA"],
    ["nested field",alter(9,["digest"]),[],"MANIFEST_SCHEMA"],
    ["object envelope",JSON.stringify({manifest:fixture}),[],"MANIFEST_SCHEMA"],
    ["unknown profile",alter(0,"aift.currency.v2"),[],"MANIFEST_PROFILE"],
    ["production network",alter(1,"main"),[],"MANIFEST_ID"],
    ["wrong immutable id",alter(3,"research:other"),[],"MANIFEST_ID"],
    ["invalid owner",alter(6,"bad owner"),[],"MANIFEST_ID"],
    ["reserved namespace",pair("aift-orchard","research:aift-orchard"),[],"MANIFEST_RESERVED"],
    ["reserved symbol",alter(5,"ATC"),[],"MANIFEST_RESERVED"],
    ["reserved display name",alter(4,"Aether Coin"),[],"MANIFEST_RESERVED"],
    ["invalid symbol",alter(5,"orc"),[],"MANIFEST_DISPLAY"],
    ["zero precision",alter(7,0),[],"MANIFEST_OK"],
    ["maximum precision",alter(7,18),[],"MANIFEST_OK"],
    ["fractional precision",alter(7,1.5),[],"MANIFEST_DENOMINATION"],
    ["precision overflow",alter(7,19),[],"MANIFEST_DENOMINATION"],
    ["negative supply cap",alter(8,"-1"),[],"MANIFEST_DENOMINATION"],
    ["leading zero cap",alter(8,"01"),[],"MANIFEST_DENOMINATION"],
    ["oversize cap",alter(8,"1".repeat(40)),[],"MANIFEST_DENOMINATION"],
    ["numeric cap",alter(8,100),[],"MANIFEST_DENOMINATION"],
    ["invalid digest",alter(9,"fake"),[],"MANIFEST_POLICY"],
    ["zero digest",alter(13,"0".repeat(64)),[],"MANIFEST_POLICY"],
    ["unapproved revision",alter(15,2),[],"MANIFEST_POLICY"],
    ["activation attempt",alter(16,"AUTHORIZED"),[],"MANIFEST_EFFECT"],
    ["reserve claim",alter(17,"BACKED"),[],"MANIFEST_EFFECT"]
  ];
  return cases.map(([name,input,registry,expected]) => {
    if (Array.isArray(registry)) Object.freeze(registry);
    const before = JSON.stringify(registry);
    const result = validateManifest(input,registry);
    const passed = result.code === expected && result.monetaryEffects === false && JSON.stringify(registry) === before && (expected === "MANIFEST_OK" ? result.status === "validated-research" && result.registryEffects === false && result.authorityVerified === false : result.status === "rejected");
    return Object.freeze({ name, expected, actual: result.code, passed });
  });
}
