require "test_helper"

class PartnerFlowTest < ActionDispatch::IntegrationTest
  def sign_in_partner
    post login_path, params: { instagram_handle: "aurige.group", password: "password123" }
  end

  test "partner logs in and lands on the overview" do
    sign_in_partner
    assert_redirected_to partner_root_path

    get partner_root_path
    assert_response :success
  end

  test "partner logging in through the shared door lands on partner root" do
    post login_path, params: { instagram_handle: "aurige.group", password: "password123" }
    assert_redirected_to partner_root_path
  end

  test "guest is sent to login" do
    get partner_venues_path
    assert_redirected_to login_path
  end

  test "member cannot access the partner area" do
    post login_path, params: { instagram_handle: "marin.member", password: "password123" }
    get partner_root_path
    assert_redirected_to member_profile_path
  end

  test "partner cannot access member or admin areas" do
    sign_in_partner
    get member_profile_path
    assert_redirected_to partner_root_path
    get admin_profiles_path
    assert_redirected_to partner_root_path
  end

  test "partner signs out to the shared login" do
    sign_in_partner
    delete logout_path
    assert_redirected_to login_path
  end

  test "creates a venue and navigates to its detail" do
    sign_in_partner
    assert_difference "Venue.count", 1 do
      post partner_venues_path, params: { name: "Maison Nouvelle", city: "cannes", kind: "club" }
    end
    venue = Venue.order(:id).last
    assert_redirected_to partner_venue_path(venue)
    assert_equal users(:partner), venue.partner_user
    assert_equal "active", venue.status
  end

  test "rejects a venue without a name" do
    sign_in_partner
    assert_no_difference "Venue.count" do
      post partner_venues_path, params: { name: "", city: "paris", kind: "restaurant" }
    end
    assert_redirected_to partner_venues_path
  end

  test "adding an experience picks the first free slot and expands it" do
    sign_in_partner
    venue = venues(:aurige) # dinner + lunch taken -> morning is first free
    assert_difference "venue.granted_experiences.count", 1 do
      post partner_venue_experiences_path(venue)
    end
    experience = venue.granted_experiences.reload.order(:id).last
    assert_equal "morning", experience.time_slot
    assert_redirected_to partner_venue_path(venue, expanded: experience.id)
  end

  test "cannot add an experience when every slot is taken" do
    sign_in_partner
    venue = venues(:vantage)
    (GrantedExperience::TIME_SLOTS - [ "golden_hour" ]).each do |slot|
      venue.granted_experiences.create!(time_slot: slot)
    end

    assert_no_difference "GrantedExperience.count" do
      post partner_venue_experiences_path(venue)
    end
    assert_redirected_to partner_venue_path(venue)
  end

  test "save changes updates experience settings" do
    sign_in_partner
    venue = venues(:aurige)
    dinner = granted_experiences(:aurige_dinner)

    patch partner_venue_path(venue), params: { experiences: [
      { id: dinner.id, time_slot: "night",
        offers: { food: false, drink: true, entry: true, transport: false },
        desired_profiles: [ "discretion" ],
        people_per_day: { mon: 0, tue: 0, wed: 0, thu: 0, fri: 4, sat: 6, sun: 0 } }
    ] }, as: :json

    assert_redirected_to partner_venue_path(venue)
    dinner.reload
    assert_equal "night", dinner.time_slot
    assert_equal({ "food" => false, "drink" => true, "entry" => true, "transport" => false }, dinner.offers)
    assert_equal [ "discretion" ], dinner.desired_profiles
    assert_equal 10, dinner.weekly_granted
  end

  test "experiences can trade time slots in one save" do
    sign_in_partner
    venue = venues(:aurige)
    dinner = granted_experiences(:aurige_dinner)
    lunch = granted_experiences(:aurige_lunch)

    patch partner_venue_path(venue), params: { experiences: [
      { id: dinner.id, time_slot: "lunch", offers: dinner.offers,
        desired_profiles: dinner.desired_profiles, people_per_day: dinner.people_per_day },
      { id: lunch.id, time_slot: "dinner", offers: lunch.offers,
        desired_profiles: lunch.desired_profiles, people_per_day: lunch.people_per_day }
    ] }, as: :json

    assert_redirected_to partner_venue_path(venue)
    assert_equal "lunch", dinner.reload.time_slot
    assert_equal "dinner", lunch.reload.time_slot
  end

  test "save rejects a slot already granted to a sibling" do
    sign_in_partner
    venue = venues(:aurige)
    dinner = granted_experiences(:aurige_dinner)

    patch partner_venue_path(venue), params: { experiences: [
      { id: dinner.id, time_slot: "lunch", offers: dinner.offers,
        desired_profiles: dinner.desired_profiles, people_per_day: dinner.people_per_day }
    ] }, as: :json

    assert_redirected_to partner_venue_path(venue)
    assert_equal "dinner", dinner.reload.time_slot
  end

  test "removes an experience" do
    sign_in_partner
    venue = venues(:aurige)
    assert_difference "GrantedExperience.count", -1 do
      delete partner_venue_experience_path(venue, granted_experiences(:aurige_lunch))
    end
    assert_redirected_to partner_venue_path(venue)
  end

  test "cannot reach another partner's venue" do
    sign_in_partner
    get partner_venue_path(venues(:other_venue))
    assert_response :not_found

    delete partner_venue_experience_path(venues(:other_venue), granted_experiences(:aurige_lunch))
    assert_response :not_found
  end
end
