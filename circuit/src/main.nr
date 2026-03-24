use dep::eddsa;
use poseidon::poseidon::PoseidonHasher;

mod test;

fn main(
    // VC data (private)
    birth_year: u32,
    issued_at: Field,
    // msg_value = Poseidon([birth_year, issued_at]) - private, derived from VC
    msg_value: Field,
    // Signature (private)
    pubkey_x: Field,
    pubkey_y: Field,
    sig_r_x: Field,
    sig_r_y: Field,
    sig_s: Field,
    // Public inputs
    min_age: pub u32,
    current_year: pub u32,
) {
    // 1. Recompute the Poseidon hash of [birth_year, issued_at].
    //    This binds the signature to BOTH attributes and prevents the prover
    //    from swapping birth_year while reusing the same credential signature.
    let msg_hash = poseidon::poseidon::bn254::hash_2([birth_year as Field, issued_at]);
    assert(msg_value == msg_hash, "msg_value does not match Poseidon([birth_year, issued_at])");

    // 2. Verify EdDSA-Poseidon signature on msg_value
    let valid: bool = eddsa::eddsa_verify::<PoseidonHasher>(
        pubkey_x,
        pubkey_y,
        sig_s,
        sig_r_x,
        sig_r_y,
        msg_value,
    );
    assert(valid, "invalid EdDSA signature");

    // 3. Selective disclosure: prove age >= min_age without revealing birth_year
    assert(birth_year + min_age <= current_year);
}
