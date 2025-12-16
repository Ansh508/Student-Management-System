using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagementApi.Data;
using StudentManagementApi.Dtos;
using StudentManagementApi.Models;

namespace StudentManagementApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] 
    public class StudentsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public StudentsController(AppDbContext db) => _db = db;

        [HttpGet]
        public async Task<ActionResult<List<Student>>> GetAll()
            => await _db.Students.AsNoTracking().OrderBy(s => s.Id).ToListAsync();

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Student>> Get(int id)
        {
            var s = await _db.Students.FindAsync(id);
            return s == null ? NotFound() : Ok(s);
        }

        [HttpPost]
        public async Task<ActionResult<Student>> Create(StudentCreateDto dto)
        {
            var s = new Student { Name = dto.Name, Class = dto.Class, Section = dto.Section };
            _db.Students.Add(s);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = s.Id }, s);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, StudentUpdateDto dto)
        {
            var s = await _db.Students.FindAsync(id);
            if (s == null) return NotFound();

            s.Name = dto.Name;
            s.Class = dto.Class;
            s.Section = dto.Section;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var s = await _db.Students.FindAsync(id);
            if (s == null) return NotFound();

            _db.Students.Remove(s);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}
