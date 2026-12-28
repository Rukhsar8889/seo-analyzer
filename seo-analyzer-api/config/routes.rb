Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      post "/auth/register", to: "auth#register"
      post "/auth/login",    to: "auth#login"
      get  "/seo/analyze",   to: "seo#analyze"
      get  "/seo/audits",    to: "seo#audits"
      get  "/health",        to: "health#index"
      post '/keywords/analyze', to: 'keywords#analyze'
      post '/backlinks/check', to: 'backlinks#check'
      post '/competitors/compare', to: 'competitors#compare'
    end
  end
end