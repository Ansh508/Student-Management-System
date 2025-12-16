namespace StudentManagementApi.Dtos
{
    public record StudentCreateDto(string Name, string Class, string Section);
    public record StudentUpdateDto(string Name, string Class, string Section);
}
