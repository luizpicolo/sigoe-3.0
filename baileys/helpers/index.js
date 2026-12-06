export const padronize_phone_number = (phone_number) => {
  let new_phone_number = phone_number.replace(/\D/g, "")
  
  if (new_phone_number.length !== 12 && new_phone_number.length !== 13){
    throw new Error("Telefone inválido");
  }
  
  let first_char = new_phone_number.match(/9/);
  let index = first_char.index;
  return `${new_phone_number.slice(0, index)}${new_phone_number.slice(index + 1)}`;
}