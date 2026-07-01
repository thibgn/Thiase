class RemoveTopThiaseRank < ActiveRecord::Migration[8.1]
  def up
    thiase = execute("SELECT id FROM ranks WHERE name = 'Thiase' LIMIT 1").first
    return unless thiase
    thiase_id = thiase["id"] || thiase[0]

    olympe = execute("SELECT id FROM ranks WHERE name = 'Olympe' LIMIT 1").first
    if olympe
      olympe_id = olympe["id"] || olympe[0]
      execute("UPDATE profiles SET rank_id = #{olympe_id.to_i} WHERE rank_id = #{thiase_id.to_i}")
    end

    execute("DELETE FROM ranks WHERE id = #{thiase_id.to_i}")
  end

  def down
    # Irreversible: re-seed the Thiase rank from db/seeds.rb if ever needed.
  end
end
