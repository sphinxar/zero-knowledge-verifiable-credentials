use dep::eddsa;
use poseidon::poseidon::PoseidonHasher;

fn main() {
    let birth_year = 1990u32;
    let issued_at = 1770227272u32;
    
    let pubkey_x = 4200177308182663119568179149077492036455446058825939863397757110586132156025 as Field;
    let pubkey_y = 5667325191554925225938358844548070788801538877741161284427016159351733838258 as Field;
    let sig_r_x = 18106066212639908424584478763631161471808699175358490721200722663865535796166 as Field;
    let sig_r_y = 4850980364299947574508670900200650071524257464952740706388553931609415665941 as Field;
    let sig_s = 2517748665844250723898964713895960107829208553582021945866035918663259108175 as Field;
    
    // Hash the message
    let msg_hash: Field = poseidon::poseidon::bn254::hash_2([
        birth_year as Field,
        issued_at as Field,
    ]);
    
    // Just test eddsa_verify
    let valid: bool = eddsa::eddsa_verify::<PoseidonHasher>(pubkey_x, pubkey_y, sig_s, sig_r_x, sig_r_y, msg_hash);
    
    // Return early so we can see what's computed
    if !valid {
        // This will show in the constraint error
        dep::std::debug_println!("invalid signature");
    }
    assert(valid);
}
