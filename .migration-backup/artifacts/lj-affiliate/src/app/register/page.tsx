"use client";

import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {useRouter} from "next/navigation";


export default function RegisterPage(){

const router = useRouter();


const [mode,setMode]=useState<"register"|"login">("register");


const [pseudo,setPseudo]=useState("");
const [email,setEmail]=useState("");
const [password,setPassword]=useState("");

const [loading,setLoading]=useState(false);



const register = async()=>{


setLoading(true);


const {data,error}=await supabase.auth.signUp({

email,
password

});


if(error){

alert(error.message);
setLoading(false);
return;

}



if(data.user){


await supabase
.from("profiles")
.insert({

id:data.user.id,

username:pseudo,

email,

affiliate_code:
"LJ"+Math.floor(Math.random()*999999)

});


router.push("/dashboard");


}



};



const login = async()=>{


setLoading(true);


const {error}=await supabase.auth.signInWithPassword({

email,

password

});


if(error){

alert(error.message);
setLoading(false);
return;

}



router.push("/dashboard");



};



return(


<div className="min-h-screen bg-black text-white flex items-center justify-center px-5">


<div className="
w-full
max-w-md
glass
rounded-3xl
p-8
">



<h1 className="
text-3xl
font-black
text-center
mb-8
">

LJ <span className="text-red-500">
AFFILIATE
</span>

</h1>




<div className="
flex
gap-3
mb-8
">


<button

onClick={()=>setMode("register")}

className={`
flex-1
py-3
rounded-xl

${mode==="register"
?"bg-red-600"
:"bg-white/5"}

`}

>

Créer compte

</button>



<button

onClick={()=>setMode("login")}

className={`
flex-1
py-3
rounded-xl

${mode==="login"
?"bg-red-600"
:"bg-white/5"}

`}

>

Connexion

</button>


</div>





{
mode==="register" &&


<input

className="
w-full
mb-4
p-4
rounded-xl
bg-black
border
border-white/10
"

placeholder="Pseudo"

value={pseudo}

onChange={(e)=>setPseudo(e.target.value)}

/>

}






<input

className="
w-full
mb-4
p-4
rounded-xl
bg-black
border
border-white/10
"

placeholder="Email"

type="email"

value={email}

onChange={(e)=>setEmail(e.target.value)}

/>






<input

className="
w-full
mb-6
p-4
rounded-xl
bg-black
border
border-white/10
"

placeholder="Mot de passe"

type="password"

value={password}

onChange={(e)=>setPassword(e.target.value)}

/>




<button

disabled={loading}

onClick={mode==="register"?register:login}

className="
w-full
bg-red-600
py-4
rounded-xl
hover:bg-red-700
transition
"

>


{

loading
?
"Chargement..."
:
mode==="register"
?
"Créer mon compte"
:
"Se connecter"

}


</button>




</div>


</div>


)


}