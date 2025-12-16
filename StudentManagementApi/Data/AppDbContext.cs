using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using StudentManagementApi.Models;
using System.Collections.Generic;
using System.Reflection.Emit;

namespace StudentManagementApi.Data
{
    public class AppDbContext : IdentityDbContext<ApplicationUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Student> Students => Set<Student>();

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);


            builder.Entity<Student>().HasData(
                new Student { Id = 1, Name = "Ansh Gupta", Class = "10", Section = "A" },
                new Student { Id = 2, Name = "Samrth Thukral", Class = "10", Section = "B" },
                new Student { Id = 3, Name = "Riya Sharma", Class = "9", Section = "C" }
            );
        }
    }
}
