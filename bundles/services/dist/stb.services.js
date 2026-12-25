var ServiceTypeMetadata;
((ServiceTypeMetadata) => {
  const _registry = new Map;
  function register(meta) {
    _registry.set(meta.typeId, {
      typeId: meta.typeId,
      name: meta.name,
      description: meta.description,
      module: meta.module
    });
  }
  ServiceTypeMetadata.register = register;
  function get(type) {
    return _registry.get(type) ?? null;
  }
  ServiceTypeMetadata.get = get;
  function all() {
    return Array.from(_registry.values());
  }
  ServiceTypeMetadata.all = all;
})(ServiceTypeMetadata ||= {});
export var Stb;
((Stb) => {
  let Disposable;
  ((Disposable) => {
    Disposable.dispose = Symbol("Disposable.dispose");
    function canDispose(value) {
      return typeof value === "object" && value !== null && typeof value[Disposable.dispose] === "function";
    }
    Disposable.canDispose = canDispose;
    function tryDispose(disposable) {
      if (canDispose(disposable)) {
        disposable[Disposable.dispose]();
      }
    }
    Disposable.tryDispose = tryDispose;
  })(Disposable = Stb.Disposable ||= {});
  let AsyncDisposable;
  ((AsyncDisposable) => {
    AsyncDisposable.disposeAsync = Symbol("AsyncDisposable.disposeAsync");
    function canDispose(value) {
      return typeof value === "object" && value !== null && typeof value[AsyncDisposable.disposeAsync] === "function";
    }
    AsyncDisposable.canDispose = canDispose;
    async function tryDisposeAsync(disposable) {
      if (canDispose(disposable)) {
        await disposable[AsyncDisposable.disposeAsync]();
      } else if (Disposable.canDispose(disposable)) {
        Disposable.tryDispose(disposable);
      }
    }
    AsyncDisposable.tryDisposeAsync = tryDisposeAsync;
  })(AsyncDisposable = Stb.AsyncDisposable ||= {});
  function ServiceType(optionsOrName) {
    const options = typeof optionsOrName === "string" ? { name: optionsOrName } : optionsOrName;
    const type = Symbol(options?.name);
    ServiceTypeMetadata.register({ typeId: type, ...options });
    return type;
  }
  Stb.ServiceType = ServiceType;
  ((ServiceType) => {
    ServiceType.Metadata = ServiceTypeMetadata;
  })(ServiceType = Stb.ServiceType ||= {});
  let ServiceDescriptor;
  ((ServiceDescriptor) => {
    function create(type, lifetime, factory) {
      return {
        type,
        key: null,
        lifetime,
        factory,
        instance: null
      };
    }
    ServiceDescriptor.create = create;
    function singleton(type, instanceOrFactory) {
      const [factory, instance] = typeof instanceOrFactory === "function" ? [instanceOrFactory, null] : [() => instanceOrFactory, instanceOrFactory];
      return {
        type,
        key: null,
        lifetime: "singleton",
        factory,
        instance
      };
    }
    ServiceDescriptor.singleton = singleton;
    function scoped(type, factory) {
      return {
        type,
        key: null,
        lifetime: "scoped",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.scoped = scoped;
    function transient(type, factory) {
      return {
        type,
        key: null,
        lifetime: "transient",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.transient = transient;
    function createKeyed(type, key, lifetime, factory) {
      return {
        type,
        key,
        lifetime,
        factory,
        instance: null
      };
    }
    ServiceDescriptor.createKeyed = createKeyed;
    function keyedSingleton(type, key, instanceOrFactory) {
      const [factory, instance] = typeof instanceOrFactory === "function" ? [instanceOrFactory, null] : [() => instanceOrFactory, instanceOrFactory];
      return {
        type,
        key,
        lifetime: "singleton",
        factory,
        instance
      };
    }
    ServiceDescriptor.keyedSingleton = keyedSingleton;
    function keyedScoped(type, key, factory) {
      return {
        type,
        key,
        lifetime: "scoped",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.keyedScoped = keyedScoped;
    function keyedTransient(type, key, factory) {
      return {
        type,
        key,
        lifetime: "transient",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.keyedTransient = keyedTransient;
  })(ServiceDescriptor = Stb.ServiceDescriptor ||= {});
  let ServiceScope;
  ((ServiceScope) => {
    ServiceScope.Type = ServiceType({
      name: "ServiceScope",
      description: "Current lifetime scope for scoped dependencies",
      module: "DependencyInjection"
    });
  })(ServiceScope = Stb.ServiceScope ||= {});
  let ServiceScopeFactory;
  ((ServiceScopeFactory) => {
    ServiceScopeFactory.Type = ServiceType({
      name: "ServiceScopeFactory",
      description: "Factory used to create new ServiceScopes",
      module: "DependencyInjection"
    });
  })(ServiceScopeFactory = Stb.ServiceScopeFactory ||= {});
  function formatService(type, key) {
    const meta = ServiceType.Metadata.get(type);
    const name = meta?.name ?? type.description ?? "UnknownService";
    const mod = meta?.module ? ` in [${meta.module}]` : "";
    const keyStr = key ? ` (keyed: '${key}')` : "";
    return `'${name}'${keyStr}${mod}`;
  }
  function createProvider(descriptors) {
    function createScope(isRoot) {
      const _descriptors = descriptors;
      const _resolutionStack = new Set;
      const _scopedCache = new Map;
      const _scopedInstances = [];
      let scopeInstance;
      const _serviceScopeFactoryInstance = {
        createScope: () => createScope(false)
      };
      function findDescriptor(typeId, key) {
        if (key !== undefined && key !== null) {
          for (let i = _descriptors.length - 1;i >= 0; i--) {
            const d = _descriptors[i];
            if (d.type === typeId && d.key === key) {
              return d;
            }
          }
          return null;
        }
        let fallbackKeyed = null;
        for (let i = _descriptors.length - 1;i >= 0; i--) {
          const d = _descriptors[i];
          if (d.type === typeId) {
            if (d.key === null) {
              return d;
            }
            if (fallbackKeyed === null) {
              fallbackKeyed = d;
            }
          }
        }
        return fallbackKeyed;
      }
      function findAllDescriptors(typeId, key) {
        const matches = [];
        for (let i = 0;i < _descriptors.length; i++) {
          const d = _descriptors[i];
          if (key !== undefined && key !== null) {
            if (d.type === typeId && d.key === key) {
              matches.push(d);
            }
          } else {
            if (d.type === typeId) {
              matches.push(d);
            }
          }
        }
        return matches;
      }
      function instantiateDescriptor(descriptor, currentProvider) {
        const resolutionKey = descriptor.key !== null ? `${String(descriptor.type)}#${descriptor.key}` : String(descriptor.type);
        if (_resolutionStack.has(resolutionKey)) {
          const chain = Array.from(_resolutionStack).join(" -> ");
          throw new Error(`Circular dependency detected: ${chain} -> ${resolutionKey}`);
        }
        function instantiate(trackInScoped) {
          _resolutionStack.add(resolutionKey);
          let created;
          if (descriptor.key === null) {
            created = descriptor.factory(currentProvider);
          } else {
            created = descriptor.factory(currentProvider, descriptor.key);
          }
          _resolutionStack.delete(resolutionKey);
          if (trackInScoped) {
            _scopedInstances.push(created);
          }
          return created;
        }
        if (descriptor.lifetime === "singleton") {
          if (descriptor.instance !== null)
            return descriptor.instance;
          descriptor.instance = instantiate(false);
          return descriptor.instance;
        }
        if (descriptor.lifetime === "scoped") {
          if (isRoot) {
            throw new Error(`Cannot resolve scoped service ${formatService(descriptor.type, descriptor.key)} from the root ServiceProvider.`);
          }
          if (_scopedCache.has(descriptor)) {
            return _scopedCache.get(descriptor);
          }
          const created = instantiate(true);
          _scopedCache.set(descriptor, created);
          return created;
        }
        return instantiate(false);
      }
      function getService(typeId, currentProvider, key) {
        if (typeId === ServiceScopeFactory.Type) {
          return _serviceScopeFactoryInstance;
        }
        if (typeId === ServiceScope.Type) {
          return isRoot ? null : scopeInstance;
        }
        if (typeId === ServiceProvider.Type) {
          return currentProvider;
        }
        const descriptor = findDescriptor(typeId, key);
        if (!descriptor)
          return null;
        return instantiateDescriptor(descriptor, currentProvider);
      }
      function getAllServices(typeId, currentProvider, key) {
        const matchedDescriptors = findAllDescriptors(typeId, key);
        return matchedDescriptors.map((d) => instantiateDescriptor(d, currentProvider));
      }
      function createProviderView(fixedKey) {
        const view = {
          find: (...types) => {
            if (types.length === 1) {
              return getService(types[0], view, fixedKey);
            }
            return types.map((t) => getService(t, view, fixedKey));
          },
          findKeyed: (type, key) => {
            return getService(type, view, key);
          },
          get: (...types) => {
            const resolveSingle = (t, key) => {
              const service = getService(t, view, key);
              if (!service) {
                throw new Error(`Service ${formatService(t, key)} not registered.`);
              }
              return service;
            };
            if (types.length === 1) {
              return resolveSingle(types[0], fixedKey);
            }
            return types.map((t) => resolveSingle(t, fixedKey));
          },
          getKeyed: (type, key) => {
            const service = getService(type, view, key);
            if (!service) {
              throw new Error(`Service ${formatService(type, key)} not registered.`);
            }
            return service;
          },
          getAll: (type) => {
            return getAllServices(type, view, fixedKey);
          },
          withKey: (key) => {
            return createProviderView(key);
          }
        };
        return view;
      }
      const provider = createProviderView(null);
      const dispose = () => {
        for (let i = _scopedInstances.length - 1;i >= 0; i--) {
          Disposable.tryDispose(_scopedInstances[i]);
        }
      };
      const disposeAsync = async () => {
        for (let i = _scopedInstances.length - 1;i >= 0; i--) {
          await AsyncDisposable.tryDisposeAsync(_scopedInstances[i]);
        }
      };
      scopeInstance = {
        provider,
        [Disposable.dispose]: dispose,
        [AsyncDisposable.disposeAsync]: disposeAsync
      };
      return scopeInstance;
    }
    return createScope(true).provider;
  }
  let ServiceProvider;
  ((ServiceProvider) => {
    ServiceProvider.create = createProvider;
    ServiceProvider.Type = ServiceType({
      name: "ServiceProvider",
      description: "The active dependency injection container",
      module: "DependencyInjection"
    });
  })(ServiceProvider = Stb.ServiceProvider ||= {});
  function createCollection() {
    const _descriptors = [];
    function addInternal(descriptorOrType, lifetime, factory) {
      if (typeof descriptorOrType === "symbol") {
        _descriptors.push(ServiceDescriptor.create(descriptorOrType, lifetime, factory));
      } else {
        _descriptors.push(descriptorOrType);
      }
      return builder;
    }
    const builder = {
      descriptors: _descriptors,
      add: addInternal,
      addSingleton(type, instanceOrFactory) {
        _descriptors.push(ServiceDescriptor.singleton(type, instanceOrFactory));
        return this;
      },
      addScoped(type, factory) {
        _descriptors.push(ServiceDescriptor.scoped(type, factory));
        return this;
      },
      addTransient(type, factory) {
        _descriptors.push(ServiceDescriptor.transient(type, factory));
        return this;
      },
      addKeyed(type, key, lifetime, factory) {
        _descriptors.push(ServiceDescriptor.createKeyed(type, key, lifetime, factory));
        return this;
      },
      addKeyedSingleton(type, key, instanceOrFactory) {
        _descriptors.push(ServiceDescriptor.keyedSingleton(type, key, instanceOrFactory));
        return this;
      },
      addKeyedScoped(type, key, factory) {
        _descriptors.push(ServiceDescriptor.keyedScoped(type, key, factory));
        return this;
      },
      addKeyedTransient(type, key, factory) {
        _descriptors.push(ServiceDescriptor.keyedTransient(type, key, factory));
        return this;
      },
      build: () => ServiceProvider.create(_descriptors)
    };
    return builder;
  }
  let ServiceCollection;
  ((ServiceCollection) => {
    ServiceCollection.create = createCollection;
  })(ServiceCollection = Stb.ServiceCollection ||= {});
})(Stb ||= {});
export const ServiceType = Stb.ServiceType;
export const Disposable = Stb.Disposable;
export const AsyncDisposable = Stb.AsyncDisposable;
export const ServiceDescriptor = Stb.ServiceDescriptor;
export const ServiceScope = Stb.ServiceScope;
export const ServiceScopeFactory = Stb.ServiceScopeFactory;
export const ServiceProvider = Stb.ServiceProvider;
export const ServiceCollection = Stb.ServiceCollection;
export default Stb;
