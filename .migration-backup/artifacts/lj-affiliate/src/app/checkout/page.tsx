"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";


export default function CheckoutPage(){

const params = useSearchParams();

const product = params.get("product") || "";


const [form,setForm]=useState({
firstname:"",
lastname:"",
email:"",
phone:"",
country:"",
payment:"",
reference:""
});


const [loading,setLoading]=useState(false);



function update(e:any){

setForm({
...form,
[e.target.name]:e.target.value
})

}



async function order(){


setLoading(true);


const ref =
localStorage.getItem("affiliate_ref") || null;



const {error}=await supabase
.from("orders")
.insert({

product_name:product,

firstname:form.firstname,

lastname:form.lastname,

email:form.email,

phone:form.phone,

country:form.country,

payment_method:form.payment,

payment_reference:form.reference,


affiliate_code:ref,


status:"pending"


});


if(error){

alert(error.message);
setLoading(false);
return;

}



alert(
"Commande envoyée. Validation en cours."
);


setLoading(false);


}



return (

<div className="
min-h-screen
bg-black
text-white
flex
items-center
justify-center
px-5
">


<div className="
glass
max-w-xl
w-full
p-8
rounded-3xl
">


<h1 className="
text-4xl
font-black
mb-8
text-center
">

Finaliser votre commande

</h1>



<p className="text-gray-400 mb-6 text-center">

Produit :
<span className="text-red-500">
 {product}
</span>

</p>



<input
name="firstname"
placeholder="Prénom"
onChange={update}
className="input"
/>


<input
name="lastname"
placeholder="Nom"
onChange={update}
className="input"
/>



<input
name="email"
placeholder="Email"
type="email"
onChange={update}
className="input"
/>



<input
name="phone"
placeholder="Numéro payeur"
onChange={update}
className="input"
/>



<input
name="country"
placeholder="Pays"
onChange={update}
className="input"
/>



<select
name="payment"
onChange={update}
className="input"
>


<option>
Choisir paiement
</option>


<option>
Moovmoney (+228 97 26 62 32)
</option>


<option>
Mixx by Yas (+228 71 56 78 19)
</option>


</select>



<input
name="reference"
placeholder="Référence paiement (facultatif)"
onChange={update}
className="input"
/>



<button

onClick={order}

className="
btn-red
w-full
mt-6
h-14
"

>

{
loading
?
"Envoi..."
:
"Passer la commande →"
}


</button>


</div>


</div>

)

}