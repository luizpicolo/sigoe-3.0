# frozen_string_literal: true

class AddPublicAccessTokenToIncidents < ActiveRecord::Migration[7.1]
  def change
    add_column :incidents, :public_access_token_digest, :string
    add_column :incidents, :public_access_token_expires_at, :datetime
    add_index :incidents, :public_access_token_digest, unique: true
  end
end
