"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  User,
  Shield,
  Star,
  ShoppingBag,
  Menu,
  Bolt,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  const [tap, setTap] = useState(0);

  const adminAccess = () => {
    const next = tap + 1;

    if (next >= 3) {
      setTap(0);

      const password = window.prompt("Mot de passe PDG");

      if (password === "adminneW") {
        localStorage.setItem("admin", "true");
        router.push("/admin");
      } else {
        alert("Accès refusé");
      }

      return;
    }

    setTap(next);

    setTimeout(() => setTap(0), 1500);
  };

  const products = [
    {
      title: "Masterclass E-commerce",
      price: "49 000",
      old: "79 000",
      sales: 214,
    },
    {
      title: "Formation Facebook Ads",
      price: "29 000",
      old: "59 000",
      sales: 132,
    },
    {
      title: "Pack Business Digital",
      price: "89 000",
      old: "129 000",
      sales: 89,
    },
  ];

  return (
    <main className="relative z-10">

      {/* HEADER */}

      <header className="max-w-7xl mx-auto px-8 py-7">

        <div className="glass h-[78px] rounded-3xl px-8 flex items-center justify-between">

          <button
            onClick={adminAccess}
            className="flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center shadow-[0_0_60px_rgba(255,0,40,.4)]">
              <Bolt size={24}/>
            </div>

            <div className="text-left">
              <div className="font-black text-2xl">
                LJ <span className="text-red-500">AFFILIATE</span>
              </div>

              <div className="text-[12px] text-gray-500">
                Produits digitaux premium
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-10 text-[15px]">

            <button className="hover:text-red-400">
              Accueil
            </button>

            <button
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  })
              }
              className="hover:text-red-400"
            >
              Produits
            </button>

            <button
              onClick={() => router.push("/login")}
              className="
              h-[46px]
              px-6
              rounded-xl
              border
              border-red-700/40
              hover:bg-red-600
              transition
              flex
              items-center
              gap-2
            "
            >
              <User size={18}/>
              Connexion
            </button>

            <button
              onClick={() => router.push("/register")}
              className="
              btn-red
              px-6
              h-[46px]
            "
            >
              Devenir Affilié
            </button>

          </nav>

          <Menu className="lg:hidden"/>
        </div>

      </header>

      {/* HERO */}

      <section className="pt-24 pb-32">

        <div className="max-w-6xl mx-auto text-center px-8">

          <div className="
          inline-flex
          px-6
          py-3
          rounded-full
          glass
          text-red-400
          mb-10
          ">
            ✦ La #1 des plateformes d'affiliation en Afrique
          </div>

          <h1
            className="
            max-w-5xl
            mx-auto
            text-[58px]
            md:text-[82px]
            font-black
            leading-[1.05]
          "
          >
            Transformez vos{" "}
            <span className="text-red-500">
              ventes digitales
            </span>

            <br />

            en{" "}

            <span
              className="
              text-red-400
              drop-shadow-[0_0_60px_rgba(255,0,40,.55)]
            "
            >
              revenus automatiques
            </span>
          </h1>

          <p
            className="
            text-gray-400
            text-[20px]
            max-w-3xl
            mx-auto
            mt-10
            leading-9
          "
          >
            Plateforme moderne de vente de produits digitaux
            premium et d’affiliation.
            Recevez des commissions sur chaque vente.
          </p>

          <div
            className="
            flex
            justify-center
            gap-5
            mt-14
            flex-wrap
          "
          >

            <button
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  })
              }
              className="
              btn-red
              px-8
              h-[54px]
            "
            >
              Découvrir les Produits
            </button>

            <button
              onClick={() => router.push("/register")}
              className="
              btn-outline
              px-8
              h-[54px]
            "
            >
              Devenir Affilié
            </button>

          </div>

          <div
            className="
            flex
            justify-center
            gap-10
            mt-14
            text-gray-400
            flex-wrap
          "
          >
            <span>🔒 Paiement sécurisé</span>

            <span>⚡ Livraison instantanée</span>

            <span>💬 Support 24/7</span>
          </div>

        </div>

      </section>

      {/* PRODUITS */}

      <section
        id="products"
        className="max-w-7xl mx-auto px-8 pb-32"
      >

        <div className="text-center">

          <div className="text-red-500 mb-4">
            Catalogue
          </div>

          <h2 className="text-5xl font-black">

            Nos Produits{" "}

            <span className="text-red-500">
              Digitaux
            </span>

          </h2>

        </div>

        <div
          className="
          mt-16
          grid
          lg:grid-cols-3
          gap-8
        "
        >

          {products.map((p) => (
            <div
              key={p.title}
              className="
              glass
              rounded-[28px]
              overflow-hidden
            "
            >

              <div
                className="
                h-[260px]
                bg-gradient-to-br
                from-red-900
                to-black
                flex
                items-center
                justify-center
                text-center
                text-3xl
                font-bold
              "
              >
                {p.title}
              </div>

              <div className="p-7">

                <div className="text-green-400 text-3xl font-black">

                  {p.price} FCFA

                </div>

                <div className="text-gray-500 line-through">

                  {p.old}

                </div>

                <div className="mt-5 text-gray-400">
                  <ShoppingBag size={18}/>
                  {" "}
                  {p.sales} ventes
                </div>

                <div className="flex gap-3 mt-8">

                  <button
                    className="
                    flex-1
                    btn-outline
                    "
                  >
                    Détails
                  </button>

  <button

onClick={()=>router.push(`/checkout?product=${p.title}`)}

className="
btn-red
flex-1
"

>

Acheter →

</button>

                </div>

              </div>

            </div>
          ))}

        </div>

      </section>

      {/* POURQUOI */}

      <section className="max-w-6xl mx-auto px-8 pb-32">

        <h2 className="text-center text-5xl font-black">

          Pourquoi devenir{" "}

          <span className="text-red-500">
            affilié
          </span>

          ?

        </h2>

        <div className="grid lg:grid-cols-2 gap-6 mt-16">

          {[
            "Commissions élevées",
            "Paiements rapides",
            "Dashboard temps réel",
            "Support dédié",
            "Plateforme sécurisée",
          ].map((v) => (
            <div
              key={v}
              className="glass p-8"
            >
              <Shield className="text-red-500 mb-4"/>

              <div className="text-2xl font-bold">
                {v}
              </div>

            </div>
          ))}

        </div>

           </section>



      {/* CTA FINAL */}

      <section className="
      max-w-5xl
      mx-auto
      px-8
      pb-32
      ">


        <div className="
        glass
        rounded-[35px]
        p-12
        text-center
        ">


          <h2 className="
          text-5xl
          font-black
          ">

          Prêt à{" "}
          
          <span className="text-red-500">
          Commencer
          </span>

          ?

          </h2>


          <p className="
          text-gray-400
          mt-6
          text-lg
          max-w-xl
          mx-auto
          ">

          Rejoignez des centaines d'affiliés qui développent leurs revenus avec LJ AFFILIATE.
          Inscription gratuite et accès immédiat à votre espace affilié.

          </p>



          <button

          onClick={()=>router.push("/register")}

          className="
          btn-red
          mt-8
          px-10
          h-[52px]
          "

          >

          Créer Mon Compte →

          </button>



        </div>


      </section>






      {/* FOOTER PREMIUM */}


      <footer className="
      border-t
      border-red-900/30
      py-16
      px-8
      ">


      <div className="
      max-w-7xl
      mx-auto
      grid
      md:grid-cols-3
      gap-12
      ">



      {/* BRAND */}


      <div>


      <div className="
      flex
      items-center
      gap-3
      ">


      <div className="
      w-12
      h-12
      rounded-2xl
      bg-red-600
      flex
      items-center
      justify-center
      ">

      <Bolt/>

      </div>



      <h3 className="
      text-2xl
      font-black
      ">

      LJ <span className="text-red-500">
      AFFILIATE
      </span>

      </h3>


      </div>



      <p className="
      text-gray-400
      mt-5
      leading-7
      ">


      Plateforme d'affiliation et de vente
      de produits digitaux premium en Afrique.


      </p>



      </div>





      {/* NAVIGATION */}


      <div>


      <h4 className="
      font-bold
      text-white
      mb-5
      uppercase
      ">

      Navigation

      </h4>


      <div className="
      space-y-3
      text-gray-400
      ">


      <p>
      &gt; Accueil
      </p>


      <p
      onClick={()=>
      document
      .getElementById("products")
      ?.scrollIntoView({
      behavior:"smooth"
      })
      }
      className="
      cursor-pointer
      hover:text-red-500
      "
      >

      &gt; Produits

      </p>


      <p>
      &gt; Avantages
      </p>


      <p>
      &gt; Comment ça marche
      </p>


      </div>


      </div>







      {/* FONDATEURS */}



      <div>


      <h4 className="
      font-bold
      text-white
      mb-5
      uppercase
      ">

      Fondateurs

      </h4>




      <div className="
      space-y-5
      ">



      <div className="
      flex
      items-center
      gap-4
      ">


      <div className="
      w-10
      h-10
      bg-red-600/20
      rounded-full
      flex
      items-center
      justify-center
      ">

      <User size={20}
      className="text-red-500"/>

      </div>


      <div>

      <p className="
      font-bold
      ">

      Florent AKAKPO

      </p>


      <p className="
      text-gray-500
      text-sm
      ">

      Fondateur

      </p>


      </div>


      </div>





      <div className="
      flex
      items-center
      gap-4
      ">


      <div className="
      w-10
      h-10
      bg-red-600/20
      rounded-full
      flex
      items-center
      justify-center
      ">


      <User size={20}
      className="text-red-500"/>


      </div>



      <div>

      <p className="
      font-bold
      ">

      Justin OCLOO

      </p>


      <p className="
      text-gray-500
      text-sm
      ">

      Co-fondateur

      </p>


      </div>


      </div>





      </div>



      </div>



      </div>





      <div className="
      max-w-7xl
      mx-auto
      border-t
      border-white/10
      mt-12
      pt-8
      text-center
      text-gray-500
      text-sm
      ">


      © 2026 LJ AFFILIATE — Tous droits réservés


      <br/>

      Fondé par Florent AKAKPO & Justin OCLOO


      </div>



      </footer>



    </main>
  );
}