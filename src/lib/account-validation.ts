export type AccountForm = {name:string;email:string;phone:string;password:string;confirm:string};
export function accountError(form:AccountForm,register:boolean):string|null {
 if(!/^\S+@\S+\.\S+$/.test(form.email.trim()))return 'Enter a valid email address.';
 if(!form.password)return 'Enter your password.';
 if(!register)return null;
 if(form.name.trim().length<2)return 'Enter your full name.';
 if(!/^\d{10}$/.test(form.phone.trim()))return 'Enter a 10-digit phone number.';
 if(form.password.length<8)return 'Password must be at least 8 characters.';
 if(form.password!==form.confirm)return 'Passwords do not match.';
 return null;
}
export function accountPayload(form:AccountForm,register:boolean){
 const credentials={email:form.email.trim(),password:form.password};
 return register?{...credentials,name:form.name.trim(),phone:form.phone.trim()}:credentials;
}