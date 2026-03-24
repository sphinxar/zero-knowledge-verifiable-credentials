use dep::eddsa;
use poseidon::poseidon::PoseidonHasher;

fn main(
    // VC data (private)
    birth_year: u32,
    msg_value: Field,
    
    // Signature (private)
    pubkey_x: Field,
    pubkey_y: Field,
    sig_r_x: Field,
    sig_r_y: Field,
    sig_s: Field,
    
    // Public inputs
    min_age: pub u32,
    current_year: pub u32
) {
    // 1. Ensure msg_value corresponds to birth_year
    //    This prevents the prover from using a valid signature on a different value
    assert(msg_value == birth_year as Field);
    
    // 2. Verify EdDSA-Poseidon signature on msg_value
    //    The issuer signed birth_year as a field element
    let valid: bool = eddsa::eddsa_verify::<PoseidonHasher>(pubkey_x, pubkey_y, sig_s, sig_r_x, sig_r_y, msg_value);
    assert(valid);
    
    // 3. Selective disclosure: prove age >= min_age without revealing birth_year
    assert(birth_year + min_age <= current_year);
}