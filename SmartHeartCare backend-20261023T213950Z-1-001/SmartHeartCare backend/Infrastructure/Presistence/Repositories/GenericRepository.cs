using Domain.Contracts;
using Microsoft.EntityFrameworkCore;
using Presistence.Data;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Presistence.Repositories
{
        public class GenericRepository<T> : IGenericRepository<T> where T : class
        {
            private readonly AppDbContext _context;
            private readonly DbSet<T> _dbSet;

            public GenericRepository(AppDbContext context)
            {
                _context = context;
                _dbSet = _context.Set<T>();
            }

            // Get All
            public async Task<IEnumerable<T>> GetAllAsync()
                => await _dbSet.AsNoTracking().ToListAsync();

            // Get By Id
            public async Task<T?> GetByIdAsync(int id)
            {
                var entity = await _dbSet.FindAsync(id);
                if (entity is IAuditableEntity auditable && auditable.Is_deleted)
                    return null;

                return entity;
            }

            // Add
            public async Task AddAsync(T entity)
                => await _dbSet.AddAsync(entity);

            // Update
            public void Update(T entity)
                => _dbSet.Update(entity);

            // Soft delete when the entity supports auditing; otherwise hard delete.
            public void Delete(T entity)
            {
                if (entity is IAuditableEntity auditable)
                {
                    auditable.Is_deleted = true;
                    auditable.Deleted_at = DateTime.UtcNow;
                    _dbSet.Update(entity);
                    return;
                }

                _dbSet.Remove(entity);
            }

            // 🔥 Get With Includes
            public async Task<IEnumerable<T>> GetAllAsync(
                params Expression<Func<T, object>>[] includes)
            {
                IQueryable<T> query = _dbSet;

                foreach (var include in includes)
                    query = query.Include(include);

                return await query.AsNoTracking().ToListAsync();
            }

            // 🔥 Filter + Includes
            public async Task<IEnumerable<T>> FindAsync(
                Expression<Func<T, bool>> predicate,
                params Expression<Func<T, object>>[] includes)
            {
                IQueryable<T> query = _dbSet.Where(predicate);

                foreach (var include in includes)
                    query = query.Include(include);

                return await query.AsNoTracking().ToListAsync();
            }
        }
}
