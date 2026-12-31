const PROFILE = 'aift.circle.native.v1';
const rule = (ok, code) => { if (!ok) throw new Error(code); };

// Local bounded instruction dispatcher. No ambient I/O, network, funds or owner
// commit capability. The host supplies trusted time; a review is not execution.
export function createNativeDispatcher(authority, trustedNow) {
  rule(authority && ['register','revoke','review','checkpoint'].every(k => typeof authority[k] === 'function') &&
    typeof trustedNow === 'function', 'NATIVE_HOST');
  return Object.freeze({
    dispatch(wire) {
      rule(typeof wire === 'string' && Buffer.byteLength(wire) <= 4096, 'NATIVE_WIRE');
      const value = JSON.parse(wire);
      rule(Array.isArray(value) && value[0] === PROFILE && JSON.stringify(value) === wire, 'NATIVE_WIRE');
      const [, native, operation, ...args] = value;
      if (native === 'Consent' && operation === 'grant' && args.length === 1)
        return authority.register(args[0]);
      if (native === 'Consent' && operation === 'revoke' && args.length === 1)
        return authority.revoke(args[0]);
      if (native === 'Reflection' && operation === 'checkpoint' && args.length === 0)
        return authority.checkpoint();
      if (native === 'Witness' && operation === 'review' && args.length === 3) {
        const [id, tuple, signature] = args;
        rule(Array.isArray(tuple) && tuple.length === 5, 'NATIVE_EVENT');
        const [circle, revision, previous, kind, evidence] = tuple;
        return authority.review(id, { circle, revision, previous, kind, evidence }, signature, trustedNow());
      }
      throw new Error('NATIVE_UNAVAILABLE');
    }
  });
}
