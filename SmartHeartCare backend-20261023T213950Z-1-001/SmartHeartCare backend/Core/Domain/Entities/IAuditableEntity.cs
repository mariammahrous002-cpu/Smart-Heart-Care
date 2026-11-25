namespace Domain.Entities
{
    public interface IAuditableEntity
    {
        DateTime Created_at { get; set; }
        DateTime? Updated_at { get; set; }
        DateTime? Deleted_at { get; set; }
        bool Is_deleted { get; set; }
    }
}
