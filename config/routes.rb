Rails.application.routes.draw do
  # Redirect to localhost from 127.0.0.1 to use same IP address with Vite server
  constraints(host: "127.0.0.1") do
    get "(*path)", to: redirect { |params, req| "#{req.protocol}localhost:#{req.port}/#{params[:path]}" }
  end

  root "sessions#new"
  get  "login",  to: "sessions#new"
  post "login",  to: "sessions#create"
  delete "logout", to: "sessions#destroy"

  post "claim", to: "claims#create"

  # The door pass — public, anonymous. GET renders, POST confirms arrival.
  # No namespace: the guard scans with a phone's camera, not the app.
  get  "verify/:token", to: "verifications#show", as: :verify
  post "verify/:token", to: "verifications#confirm"

  namespace :member do
    resource :profile, only: %i[show edit update]
    get "experiences", to: "experiences#show", as: :experiences
    resources :invitations, only: %i[new create]
    resources :experience_invitations, only: [] do
      member do
        patch :accept
        patch :decline
      end
    end
  end

  namespace :partner do
    post "claim", to: "claims#create"

    root "dashboard#show"

    resources :venues, only: %i[index create show update] do
      member do
        patch :toggle_status
      end
      resources :experiences, controller: "granted_experiences", only: %i[create destroy]
    end
  end

  namespace :admin do
    resources :profiles, only: %i[index new create show update]
    resources :partners, only: %i[index new create] do
      member do
        post :act_as
      end
      collection do
        delete :stop_acting
      end
    end
    resources :invitations, only: %i[index] do
      member do
        patch :approve
        patch :reject
      end
    end
    get "experiences", to: "experiences#index"
    resources :experience_invitations, only: %i[create] do
      member do
        patch :cancel
      end
    end
  end

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  get "up" => "rails/health#show", as: :rails_health_check
end
