require 'digest'
require 'securerandom'

class Incident < ApplicationRecord
  include SearchCop

  PUBLIC_ACCESS_TOKEN_TTL = 30.days

  validates :user, :assistant, :description, :date_incident, :time_incident, :type_incident, presence: true
  validates :visibility, presence: true, inclusion: { in: %w[public private] }

  delegate :ra, to: :user, prefix: true
  delegate :name, to: :course, prefix: true

  enum :is_resolved, { no_: 0, yes_: 1 }
  enum :type_student, { non_resident: 0, resident: 1 }
  enum :sanction, { verbal_warning: 0, written_warning: 1, suspension: 2, quitting_school: 3 }

  belongs_to :student, optional: true
  belongs_to :user
  belongs_to :course, optional: true
  belongs_to :assistant, class_name: 'User'
  belongs_to :school_group, optional: true
  belongs_to :type_incident
  belongs_to :sector, optional: true
  has_many :attachments, class_name: 'IncidentAttachment', dependent: :destroy
  has_and_belongs_to_many :prohibition_and_responsibilities
  has_and_belongs_to_many :student_duties

  search_scope :search do
    attributes incident: 'id'
    attributes student: 'student.id'
    attributes course: 'course.id'
    attributes course_name: 'course.name'
    attributes student_name: 'student.name'
    attributes type_student: 'type_student'
    attributes type_incident: 'type_incident.name'
    attributes type_incident_id: 'type_incident.id'
    attributes date_incident: 'date_incident'
  end

  # Visibility is identical for lists, reports, dashboards and direct access.
  def self.visible_to(user)
    return none unless user
    return all if user.super_admin?
    return none if user.polo_id.nil?

    scope = joins(:course).where(courses: { polo_id: user.polo_id })
    if !user.admin? && user.permissions.exists?(entity: 'Incident', can_read_restricted: true)
      scope.where(user_id: user.id)
    else
      scope.where(visibility: 'public').or(scope.where(user_id: user.id))
    end
  end

  def student_name
    student.present? ? student.name : ' ---- '
  end

  def signed_by_student_in
    signed_in.strftime('%d/%m/%Y') if signed_in.present?
  end

  def self.by_years(params_return)
    joins(:course).where(params_return).group_by_year(:created_at, format: '%Y').count
  end

  def self.by_campus(params_return)
    joins(:course, user: :polo).where(params_return).group('polos.name').order(Arel.sql('COUNT(*) DESC')).count
  end

  def self.by_courses(params_return)
    joins(:course).where(params_return).group(:'courses.name').order(Arel.sql('COUNT(*) DESC')).count
  end

  def self.by_is_resolved(params_return = {})
    result = joins(:course).where(params_return).group(:is_resolved).order(Arel.sql('COUNT(*) DESC')).count
    result['Apenas Registradas'] = result.delete('no_').to_i + result.delete(nil).to_i
    result['Dada ciência / Resolvida'] = result.delete 'yes_'
    result.compact
  end

  def self.by_type_incident(params_return)
    joins(:course).where(params_return).joins(:type_incident).group(:'type_incidents.name').order(Arel.sql('COUNT(*) DESC')).count
  end

  def self.by_sanction(params_return)
    result = joins(:course).where(params_return).group(:sanction).count
    result['Suspensão'] = result.delete 'suspension'
    result['Advertência Escrita'] = result.delete 'written_warning'
    result['Advertência Verbal'] = result.delete 'verbal_warning'
    result['Desligamento'] = result.delete 'quitting_school'
    result['Não se Aplica'] = result.delete nil
    result.compact
  end

  def self.ordenation_attributes
    [%w[ID id], %w[Estudante student_id], %w[Data date_incident], %w[Turma course_id]]
  end

  def issue_public_access_token!
    raw_token = SecureRandom.urlsafe_base64(32)
    update_columns(
      public_access_token_digest: Digest::SHA256.hexdigest(raw_token),
      public_access_token_expires_at: PUBLIC_ACCESS_TOKEN_TTL.from_now,
      updated_at: Time.current
    )
    raw_token
  end

  def self.find_by_public_access_token(token)
    return if token.blank?

    digest = Digest::SHA256.hexdigest(token)
    where(public_access_token_digest: digest)
      .where('public_access_token_expires_at IS NULL OR public_access_token_expires_at > ?', Time.current)
      .first
  end
end
