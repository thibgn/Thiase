Rails.application.routes.draw do
  # Redirect to localhost from 127.0.0.1 to use same IP address with Vite server
  constraints(host: "127.0.0.1") do
    get "(*path)", to: redirect { |params, req| "#{req.protocol}localhost:#{req.port}/#{params[:path]}" }
  end

  root "sessions#new"
  get  "login",  to: "sessions#new"
  post "login",  to: "sessions#create"
  delete "logout", to: "sessions#destroy"

  get  "claim", to: "claims#show"
  post "claim", to: "claims#create"

  namespace :member do
    resource :profile, only: %i[show edit update]
    resources :invitations, only: %i[new create]
  end

  namespace :admin do
    resources :profiles, only: %i[index new create show update]
    resources :invitations, only: %i[index] do
      member do
        patch :approve
        patch :reject
      end
    end
  end

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  get "up" => "rails/health#show", as: :rails_health_check
end
