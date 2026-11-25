using Domain.Contracts;
using Presistence.Data;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Presistence.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AppDbContext _context;
        private readonly Dictionary<Type, object> _repositories;

        public UnitOfWork(AppDbContext context)
        {
            _context = context;
            _repositories = new Dictionary<Type, object>();
        }

        // 🔥 Generic Repository باستخدام Dictionary
        public IGenericRepository<T> Repository<T>() where T : class
        {
            var type = typeof(T);

            if (!_repositories.ContainsKey(type))
            {
                var repositoryInstance = new GenericRepository<T>(_context);
                _repositories[type] = repositoryInstance;
            }

            return (IGenericRepository<T>)_repositories[type];
        }

        // 🔥 Save (Transaction واحد لكل العمليات)
        public async Task<int> CompleteAsync()
            => await _context.SaveChangesAsync();

        // 🔥 Dispose صح
        public async ValueTask DisposeAsync()
            => await _context.DisposeAsync();
    }
}
