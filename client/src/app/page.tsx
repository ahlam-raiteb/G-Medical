
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-pink-500 to-pink-600 p-2 rounded-lg">
                <span className="text-white text-xl">🏥</span>
              </div>
              <span className="font-bold text-xl text-gray-800">MedCare<span className="text-pink-600">Admin</span></span>
            </div>
      
            
            <Link 
              href="/login"
              className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2 rounded-lg font-medium transition shadow-md hover:shadow-lg"
            >
              Connexion
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-50 via-white to-pink-50 opacity-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-block bg-pink-100 rounded-full px-4 py-1 mb-4">
              <span className="text-pink-600 text-sm font-medium">Solution Médicale Complète</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Gérez votre équipe et{' '}
              <span className="text-pink-600">médicaments</span>
              <br />
              en toute simplicité
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Plateforme tout-en-un pour l'organisation des équipes médicales 
              et la gestion centralisée des médicaments
            </p>
            <Link
              href="/login"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-semibold px-8 py-3 rounded-lg transition shadow-lg hover:shadow-xl"
            >
              Commencer maintenant
            </Link>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-gradient-to-br from-pink-50 to-white rounded-xl p-6 text-center border border-pink-100">
            <div className="text-pink-600 text-4xl mb-3">💊</div>
            <div className="text-3xl font-bold text-gray-800">500+</div>
            <div className="text-gray-600">Médicaments référencés</div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-white rounded-xl p-6 text-center border border-pink-100">
            <div className="text-pink-600 text-4xl mb-3">👨‍⚕️</div>
            <div className="text-3xl font-bold text-gray-800">50+</div>
            <div className="text-gray-600">Membres d'équipe</div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-white rounded-xl p-6 text-center border border-pink-100">
            <div className="text-pink-600 text-4xl mb-3">⭐</div>
            <div className="text-3xl font-bold text-gray-800">99%</div>
            <div className="text-gray-600">Satisfaction client</div>
          </div>
        </div>
      </div>

      {/* Fonctionnalités */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Fonctionnalités <span className="text-pink-600">principales</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour gérer efficacement votre structure médicale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">📦</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Gestion des stocks</h3>
              <p className="text-gray-600">Suivez en temps réel vos stocks de médicaments et recevez des alertes</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">👥</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Gestion d'équipe</h3>
              <p className="text-gray-600">Organisez les plannings et suivez les performances de votre équipe</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Tableau de bord</h3>
              <p className="text-gray-600">Visualisez toutes vos données importantes en un coup d'oeil</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">📅</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Planning médical</h3>
              <p className="text-gray-600">Gérez les rendez-vous et les disponibilités des médecins</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">📈</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Rapports détaillés</h3>
              <p className="text-gray-600">Générez des rapports sur les ventes et l'utilisation des médicaments</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition border-b-4 border-pink-500">
              <div className="bg-pink-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <span className="text-pink-600 text-2xl">🔒</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Sécurisé</h3>
              <p className="text-gray-600">Données protégées et accès administrateur sécurisé</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}