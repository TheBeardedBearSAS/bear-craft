# Arquitectura Flutter - Clean Architecture y Mejores Prácticas

## Principio Central

La arquitectura Flutter debe seguir los principios de **Clean Architecture** popularizados por Robert C. Martin (Uncle Bob), adaptados al contexto de Flutter/Dart.

**Objetivos**:
- Separación de Responsabilidades
- Testabilidad máxima
- Independencia del framework
- Independencia de la UI
- Independencia de la base de datos
- Mantenibilidad y escalabilidad

---

## Vista General: Clean Architecture

### Las 3 Capas Principales

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION                          │
│  (UI, Gestión de Estado, Navegación)                   │
│                                                         │
│  - Páginas (Screens)                                   │
│  - Widgets                                              │
│  - BLoC / Riverpod / Provider                          │
│  - View Models                                          │
│                                                         │
│  Depende de: DOMAIN                                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│                      DOMAIN                             │
│  (Lógica de Negocio, Entidades, Casos de Uso)         │
│                                                         │
│  - Entidades (modelos de negocio puros)               │
│  - Casos de Uso (lógica de negocio)                   │
│  - Interfaces de Repository                            │
│                                                         │
│  Depende de NADA (capa más pura)                      │
└─────────────────────────────────────────────────────────┘
                         ↑
┌─────────────────────────────────────────────────────────┐
│                       DATA                              │
│  (Fuentes de Datos, Repositories, Models)              │
│                                                         │
│  - Models (serialización)                              │
│  - Data Sources (Remote, Local)                        │
│  - Implementaciones de Repository                      │
│                                                         │
│  Depende de: DOMAIN (implementa interfaces)            │
└─────────────────────────────────────────────────────────┘
```

### Regla de Dependencia

**CRUCIAL**: Las dependencias siempre deben apuntar hacia adentro.

```
PRESENTATION → DOMAIN ← DATA
     ↓                    ↑
  Depende de          Depende de
```

---

## Estructura de Carpetas Completa

### Organización Recomendada

```
lib/
├── core/                           # Funcionalidad compartida
│   ├── constants/                  # Constantes globales
│   │   ├── api_constants.dart
│   │   ├── app_constants.dart
│   │   └── storage_constants.dart
│   │
│   ├── errors/                     # Manejo de errores
│   │   ├── exceptions.dart
│   │   └── failures.dart
│   │
│   ├── extensions/                 # Extensiones de Dart
│   │   ├── build_context_extension.dart
│   │   ├── date_time_extension.dart
│   │   └── string_extension.dart
│   │
│   ├── network/                    # Configuración de red
│   │   ├── api_client.dart
│   │   ├── network_info.dart
│   │   └── interceptors/
│   │       ├── auth_interceptor.dart
│   │       └── logging_interceptor.dart
│   │
│   ├── theme/                      # Tema de la app
│   │   ├── app_theme.dart
│   │   ├── colors.dart
│   │   ├── text_styles.dart
│   │   └── dimensions.dart
│   │
│   ├── utils/                      # Utilidades
│   │   ├── validators.dart
│   │   ├── formatters.dart
│   │   └── helpers.dart
│   │
│   └── widgets/                    # Widgets reutilizables
│       ├── app_button.dart
│       ├── app_text_field.dart
│       ├── loading_indicator.dart
│       └── error_widget.dart
│
├── features/                       # Funcionalidades de negocio
│   │
│   ├── authentication/             # Feature: Autenticación
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   ├── auth_local_datasource.dart
│   │   │   │   └── auth_remote_datasource.dart
│   │   │   ├── models/
│   │   │   │   ├── login_request_model.dart
│   │   │   │   ├── login_response_model.dart
│   │   │   │   └── user_model.dart
│   │   │   └── repositories/
│   │   │       └── auth_repository_impl.dart
│   │   │
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── user.dart
│   │   │   ├── repositories/
│   │   │   │   └── auth_repository.dart
│   │   │   └── usecases/
│   │   │       ├── login.dart
│   │   │       ├── logout.dart
│   │   │       ├── register.dart
│   │   │       └── get_current_user.dart
│   │   │
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── auth_bloc.dart
│   │       │   ├── auth_event.dart
│   │       │   └── auth_state.dart
│   │       ├── pages/
│   │       │   ├── login_page.dart
│   │       │   └── register_page.dart
│   │       └── widgets/
│   │           ├── login_form.dart
│   │           └── social_login_buttons.dart
│   │
│   ├── products/                   # Feature: Productos
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   ├── product_local_datasource.dart
│   │   │   │   └── product_remote_datasource.dart
│   │   │   ├── models/
│   │   │   │   └── product_model.dart
│   │   │   └── repositories/
│   │   │       └── product_repository_impl.dart
│   │   │
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── product.dart
│   │   │   ├── repositories/
│   │   │   │   └── product_repository.dart
│   │   │   └── usecases/
│   │   │       ├── get_products.dart
│   │   │       ├── get_product_detail.dart
│   │   │       └── search_products.dart
│   │   │
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── product_list/
│   │       │   │   ├── product_list_bloc.dart
│   │       │   │   ├── product_list_event.dart
│   │       │   │   └── product_list_state.dart
│   │       │   └── product_detail/
│   │       │       ├── product_detail_bloc.dart
│   │       │       ├── product_detail_event.dart
│   │       │       └── product_detail_state.dart
│   │       ├── pages/
│   │       │   ├── product_list_page.dart
│   │       │   └── product_detail_page.dart
│   │       └── widgets/
│   │           ├── product_card.dart
│   │           ├── product_grid.dart
│   │           └── product_search_bar.dart
│   │
│   └── [other_features]/          # Otras funcionalidades...
│
├── config/                         # Configuración
│   ├── routes/
│   │   ├── app_router.dart
│   │   └── route_names.dart
│   └── env/
│       ├── env.dart
│       └── env_config.dart
│
├── dependency_injection.dart       # Configuración de DI (get_it/injectable)
└── main.dart                       # Punto de entrada
```

---

## Capa DOMAIN: El Núcleo del Negocio

### 1. Entidades

**Rol**: Objetos de negocio puros, sin lógica de persistencia o presentación.

**Características**:
- Inmutables (preferir `@immutable` o `@freezed`)
- Sin dependencias externas
- Sin anotaciones JSON
- Igualdad basada en contenido (usar `Equatable`)

```dart
// lib/features/products/domain/entities/product.dart

import 'package:equatable/equatable.dart';

/// Representa un producto en el dominio de negocio.
///
/// Esta clase es una entidad pura sin dependencias externas.
class Product extends Equatable {
  /// Identificador único del producto
  final String id;

  /// Nombre del producto
  final String name;

  /// Descripción detallada
  final String description;

  /// Precio en centavos (evita problemas de float)
  final int priceInCents;

  /// URL de la imagen principal
  final String imageUrl;

  /// Categoría del producto
  final String category;

  /// Stock disponible
  final int stock;

  /// Fecha de creación
  final DateTime createdAt;

  const Product({
    required this.id,
    required this.name,
    required this.description,
    required this.priceInCents,
    required this.imageUrl,
    required this.category,
    required this.stock,
    required this.createdAt,
  });

  /// Retorna el precio formateado en euros
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  /// Indica si el producto está en stock
  bool get isInStock => stock > 0;

  /// Indica si el stock es bajo (< 10)
  bool get isLowStock => stock > 0 && stock < 10;

  @override
  List<Object?> get props => [
        id,
        name,
        description,
        priceInCents,
        imageUrl,
        category,
        stock,
        createdAt,
      ];
}
```

**Alternativa con Freezed** (recomendado para menos boilerplate):

```dart
// lib/features/products/domain/entities/product.dart

import 'package:freezed_annotation/freezed_annotation.dart';

part 'product.freezed.dart';

@freezed
abstract class Product with _$Product {
  const Product._(); // Constructor privado para métodos personalizados

  const factory Product({
    required String id,
    required String name,
    required String description,
    required int priceInCents,
    required String imageUrl,
    required String category,
    required int stock,
    required DateTime createdAt,
  }) = _Product;

  // Getters personalizados
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  bool get isInStock => stock > 0;
  bool get isLowStock => stock > 0 && stock < 10;
}
```

### 2. Interfaces de Repository

**Rol**: Contratos que definen cómo acceder a los datos, sin implementación.

**Características**:
- Clase abstracta o interfaz pura
- Retornar `Either<Failure, Success>` (con **fpdart** — `dartz` está abandonado) o la sealed class nativa `Result<T>` (recomendado)
- Async con `Future`
- Nomenclatura: `[Entity]Repository`

```dart
// lib/features/products/domain/repositories/product_repository.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';

/// Interfaz para acceder a los datos de productos.
///
/// Esta interfaz define el contrato que cualquier
/// implementación concreta del repositorio de productos debe respetar.
abstract class ProductRepository {
  /// Recupera la lista de todos los productos.
  ///
  /// Retorna [Right<List<Product>>] en caso de éxito,
  /// o [Left<Failure>] en caso de error.
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  /// Recupera un producto por su ID.
  ///
  /// Retorna [Right<Product>] si el producto existe,
  /// o [Left<Failure>] si no se encuentra o hay error.
  Future<Either<Failure, Product>> getProductById(String id);

  /// Busca productos por nombre o descripción.
  ///
  /// [query]: Término de búsqueda
  /// [category]: Filtro opcional de categoría
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  });

  /// Recupera productos de una categoría específica.
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}
```

**Alternativa con Result<T>** (sealed class nativa — recomendado para Dart 3.x):

```dart
// lib/core/utils/result.dart
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../features/products/domain/entities/product.dart';

part 'result.freezed.dart';

@freezed
sealed class Result<T> with _$Result<T> {
  const factory Result.success(T data) = Success<T>;
  const factory Result.failure(String error) = ResultFailure<T>;
}

// Uso en repository
abstract class ProductRepository {
  Future<Result<List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  Future<Result<Product>> getProductById(String id);
}
```

### 3. Casos de Uso

**Rol**: Encapsular lógica de negocio para una acción específica.

**Principio**: Un Caso de Uso = Una acción de negocio

**Características**:
- Único método público: `call()`
- Toma repository vía inyección de dependencias
- Contiene validaciones y reglas de negocio
- Nomenclatura: Verbo en infinitivo (GetProducts, CreateOrder, etc.)

```dart
// lib/features/products/domain/usecases/get_products.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Recupera la lista paginada de productos.
///
/// Este caso de uso maneja la lógica de negocio para recuperar productos,
/// incluyendo validación de parámetros.
class GetProducts {
  final ProductRepository repository;

  GetProducts(this.repository);

  /// Ejecuta el caso de uso.
  ///
  /// [page]: Número de página (comienza en 1)
  /// [limit]: Número de elementos por página (máx 100)
  ///
  /// Retorna [Right<List<Product>>] en caso de éxito,
  /// o [Left<Failure>] en caso de error.
  Future<Either<Failure, List<Product>>> call({
    int page = 1,
    int limit = 20,
  }) async {
    // Validación de parámetros de negocio
    if (page < 1) {
      return const Left(ValidationFailure('La página debe ser >= 1'));
    }

    if (limit < 1 || limit > 100) {
      return const Left(ValidationFailure('El límite debe estar entre 1 y 100'));
    }

    // Delegación al repositorio
    return await repository.getProducts(page: page, limit: limit);
  }
}
```

```dart
// lib/features/products/domain/usecases/search_products.dart

import 'package:fpdart/fpdart.dart';
import 'package:equatable/equatable.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Parámetros de la búsqueda de productos.
class SearchProductsParams extends Equatable {
  final String query;
  final String? category;
  final int? minPrice;
  final int? maxPrice;
  final bool inStockOnly;

  const SearchProductsParams({
    required this.query,
    this.category,
    this.minPrice,
    this.maxPrice,
    this.inStockOnly = false,
  });

  @override
  List<Object?> get props => [query, category, minPrice, maxPrice, inStockOnly];
}

/// Busca productos según varios criterios.
class SearchProducts {
  final ProductRepository repository;

  SearchProducts(this.repository);

  Future<Either<Failure, List<Product>>> call(
    SearchProductsParams params,
  ) async {
    // Validación
    if (params.query.trim().isEmpty) {
      return const Left(ValidationFailure('Query cannot be empty'));
    }

    if (params.query.length < 2) {
      return const Left(ValidationFailure('Query must be at least 2 characters'));
    }

    if (params.minPrice != null && params.maxPrice != null) {
      if (params.minPrice! > params.maxPrice!) {
        return const Left(
          ValidationFailure('Min price cannot be greater than max price'),
        );
      }
    }

    // Obtener los productos
    final result = await repository.searchProducts(
      query: params.query,
      category: params.category,
    );

    // Posprocesamiento (filtrado en el cliente si es necesario)
    return result.fold(
      (failure) => Left(failure),
      (products) {
        var filtered = products;

        // Filtro por precio
        if (params.minPrice != null) {
          filtered = filtered
              .where((p) => p.priceInCents >= params.minPrice!)
              .toList();
        }

        if (params.maxPrice != null) {
          filtered = filtered
              .where((p) => p.priceInCents <= params.maxPrice!)
              .toList();
        }

        // Filtro por stock
        if (params.inStockOnly) {
          filtered = filtered.where((p) => p.isInStock).toList();
        }

        return Right(filtered);
      },
    );
  }
}
```

---

## Capa DATA: acceso a los datos

### 1. Models (DTOs - Data Transfer Objects)

**Rol**: representación de los datos para serialización/deserialización.

**Características**:
- Anotaciones JSON
- Métodos `fromJson` / `toJson`
- Conversión desde/hacia la Entity
- Puede contener lógica de mapeo

```dart
// lib/features/products/data/models/product_model.dart

import 'package:freezed_annotation/freezed_annotation.dart';
import '../../domain/entities/product.dart';

part 'product_model.freezed.dart';
part 'product_model.g.dart';

/// Modelo de datos de Product con serialización JSON.
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    required String description,
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') required String imageUrl,
    required String category,
    required int stock,
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  /// Deserialización desde JSON
  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  /// Conversión a la entidad de dominio
  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description,
      priceInCents: priceInCents,
      imageUrl: imageUrl,
      category: category,
      stock: stock,
      createdAt: createdAt,
    );
  }

  /// Creación desde la entidad de dominio
  factory ProductModel.fromEntity(Product product) {
    return ProductModel(
      id: product.id,
      name: product.name,
      description: product.description,
      priceInCents: product.priceInCents,
      imageUrl: product.imageUrl,
      category: product.category,
      stock: product.stock,
      createdAt: product.createdAt,
    );
  }
}
```

**Gestión de valores nulos de la API**:

```dart
// Cuando la API puede devolver null
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    String? description, // Nulable en la API
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') String? imageUrl, // Nulable en la API
    required String category,
    @Default(0) int stock, // Valor por defecto
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description ?? '', // Valor por defecto para la entidad
      priceInCents: priceInCents,
      imageUrl: imageUrl ?? 'assets/images/placeholder.png',
      category: category,
      stock: stock,
      createdAt: createdAt,
    );
  }
}
```

### 2. Data Sources

**Rol**: acceso directo a las fuentes de datos (API, BD local, caché).

**Tipos**:
- `RemoteDataSource`: API REST, GraphQL, etc.
- `LocalDataSource`: SQLite, Hive, SharedPreferences, etc.

#### Remote Data Source (API)

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';
import '../models/product_model.dart';

part 'product_remote_datasource.g.dart';

/// Fuente de datos remota de los productos (API).
@RestApi()
abstract class ProductRemoteDataSource {
  factory ProductRemoteDataSource(Dio dio, {String baseUrl}) =
      _ProductRemoteDataSource;

  /// Obtiene la lista paginada de productos
  @GET('/products')
  Future<List<ProductModel>> getProducts({
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });

  /// Obtiene un producto por su ID
  @GET('/products/{id}')
  Future<ProductModel> getProductById(@Path('id') String id);

  /// Búsqueda de productos
  @GET('/products/search')
  Future<List<ProductModel>> searchProducts({
    @Query('q') required String query,
    @Query('category') String? category,
  });

  /// Obtiene los productos de una categoría
  @GET('/products/category/{category}')
  Future<List<ProductModel>> getProductsByCategory(
    @Path('category') String category, {
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });
}
```

**Alternativa sin Retrofit (Dio puro)**:

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interfaz de la fuente de datos remota
abstract class ProductRemoteDataSource {
  Future<List<ProductModel>> getProducts({int page = 1, int limit = 20});
  Future<ProductModel> getProductById(String id);
  Future<List<ProductModel>> searchProducts({
    required String query,
    String? category,
  });
  Future<List<ProductModel>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}

/// Implementación con Dio
class ProductRemoteDataSourceImpl implements ProductRemoteDataSource {
  final Dio dio;

  ProductRemoteDataSourceImpl({required this.dio});

  @override
  Future<List<ProductModel>> getProducts({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await dio.get(
        '/products',
        queryParameters: {'page': page, 'limit': limit},
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data['data'] ?? response.data;
        return data.map((json) => ProductModel.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to load products');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    } catch (e) {
      throw ServerException('Unexpected error: $e');
    }
  }

  @override
  Future<ProductModel> getProductById(String id) async {
    try {
      final response = await dio.get('/products/$id');

      if (response.statusCode == 200) {
        return ProductModel.fromJson(response.data);
      } else {
        throw ServerException('Product not found');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  @override
  Future<List<ProductModel>> searchProducts({
    required String query,
    String? category,
  }) async {
    try {
      final response = await dio.get(
        '/products/search',
        queryParameters: {
          'q': query,
          if (category != null) 'category': category,
        },
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data['data'] ?? response.data;
        return data.map((json) => ProductModel.fromJson(json)).toList();
      } else {
        throw ServerException('Search failed');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  @override
  Future<List<ProductModel>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await dio.get(
        '/products/category/$category',
        queryParameters: {'page': page, 'limit': limit},
      );
      final List<dynamic> data = response.data['data'] ?? response.data;
      return data.map((json) => ProductModel.fromJson(json)).toList();
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  String _handleDioError(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Connection timeout';
      case DioExceptionType.badResponse:
        return 'Server error: ${e.response?.statusCode}';
      case DioExceptionType.cancel:
        return 'Request cancelled';
      default:
        return 'Network error';
    }
  }
}
```

#### Local Data Source (caché)

```dart
// lib/features/products/data/datasources/product_local_datasource.dart

import 'package:hive_ce/hive_ce.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interfaz de la fuente de datos local
abstract class ProductLocalDataSource {
  Future<List<ProductModel>> getCachedProducts();
  Future<void> cacheProducts(List<ProductModel> products);
  Future<ProductModel> getCachedProduct(String id);
  Future<void> cacheProduct(ProductModel product);
  Future<void> clearCache();
}

/// Implementación con Hive: productos guardados como maps JSON (sin TypeAdapter)
class ProductLocalDataSourceImpl implements ProductLocalDataSource {
  final Box<Map<dynamic, dynamic>> productBox;

  ProductLocalDataSourceImpl({required this.productBox});

  ProductModel _decode(Map<dynamic, dynamic> json) =>
      ProductModel.fromJson(Map<String, dynamic>.from(json));

  @override
  Future<List<ProductModel>> getCachedProducts() async {
    try {
      return productBox.values.map(_decode).toList();
    } catch (e) {
      throw CacheException('Failed to get cached products: $e');
    }
  }

  @override
  Future<void> cacheProducts(List<ProductModel> products) async {
    try {
      // Vaciar y volver a cachear
      await productBox.clear();
      await productBox.putAll({
        for (final product in products) product.id: product.toJson(),
      });
    } catch (e) {
      throw CacheException('Failed to cache products: $e');
    }
  }

  @override
  Future<ProductModel> getCachedProduct(String id) async {
    final json = productBox.get(id);
    if (json == null) {
      throw CacheException('Product not found in cache');
    }
    return _decode(json);
  }

  @override
  Future<void> cacheProduct(ProductModel product) async {
    try {
      await productBox.put(product.id, product.toJson());
    } catch (e) {
      throw CacheException('Failed to cache product: $e');
    }
  }

  @override
  Future<void> clearCache() async {
    try {
      await productBox.clear();
    } catch (e) {
      throw CacheException('Failed to clear cache: $e');
    }
  }
}
```

### 3. Implementación del Repository

**Rol**: orquestar las data sources e implementar la interfaz del dominio.

**Responsabilidades**:
- Elegir entre remoto y local según el contexto
- Gestionar la caché
- Convertir las excepciones en Failures
- Convertir los Models en Entities

```dart
// lib/features/products/data/repositories/product_repository_impl.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/exceptions.dart';
import '../../../../core/errors/failures.dart';
import '../../../../core/network/network_info.dart';
import '../../domain/entities/product.dart';
import '../../domain/repositories/product_repository.dart';
import '../datasources/product_local_datasource.dart';
import '../datasources/product_remote_datasource.dart';

/// Implementación del repositorio de productos.
///
/// Orquesta las fuentes de datos remota y local,
/// gestiona la caché y las estrategias offline-first.
class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDataSource remoteDataSource;
  final ProductLocalDataSource localDataSource;
  final NetworkInfo networkInfo;

  ProductRepositoryImpl({
    required this.remoteDataSource,
    required this.localDataSource,
    required this.networkInfo,
  });

  @override
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  }) async {
    if (await networkInfo.isConnected) {
      // En línea: obtener de la API y cachear
      try {
        final remoteProducts = await remoteDataSource.getProducts(
          page: page,
          limit: limit,
        );

        // Cachear solo la primera página
        if (page == 1) {
          await localDataSource.cacheProducts(remoteProducts);
        }

        // Convertir los models en entities
        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      } catch (e) {
        return Left(ServerFailure('Unexpected error: $e'));
      }
    } else {
      // Sin conexión: leer de la caché
      try {
        final cachedProducts = await localDataSource.getCachedProducts();

        if (cachedProducts.isEmpty) {
          return const Left(
            CacheFailure('No cached data available offline'),
          );
        }

        final products = cachedProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }

  @override
  Future<Either<Failure, Product>> getProductById(String id) async {
    if (await networkInfo.isConnected) {
      try {
        final remoteProduct = await remoteDataSource.getProductById(id);

        // Cachear el producto
        await localDataSource.cacheProduct(remoteProduct);

        return Right(remoteProduct.toEntity());
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      }
    } else {
      try {
        final cachedProduct = await localDataSource.getCachedProduct(id);
        return Right(cachedProduct.toEntity());
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }

  @override
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  }) async {
    // La búsqueda necesita conexión
    if (!await networkInfo.isConnected) {
      return const Left(NetworkFailure('No internet connection'));
    }

    try {
      final results = await remoteDataSource.searchProducts(
        query: query,
        category: category,
      );

      final products = results.map((model) => model.toEntity()).toList();

      return Right(products);
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    }
  }

  @override
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  }) async {
    if (await networkInfo.isConnected) {
      try {
        final remoteProducts = await remoteDataSource.getProductsByCategory(
          category,
          page: page,
          limit: limit,
        );

        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      }
    } else {
      // Alternativa: filtrar la caché local
      try {
        final cachedProducts = await localDataSource.getCachedProducts();

        final filteredProducts = cachedProducts
            .where((p) => p.category == category)
            .map((model) => model.toEntity())
            .toList();

        return Right(filteredProducts);
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }
}
```

---

## Capa PRESENTATION: interfaz de usuario

### 1. Gestión de estado con BLoC

**Patrón BLoC (Business Logic Component)**:
- Separar la lógica de negocio de la UI
- Events → BLoC → States
- Fácil de probar

#### Events

```dart
// lib/features/products/presentation/bloc/product_list/product_list_event.dart

import 'dart:async';

import 'package:equatable/equatable.dart';

abstract class ProductListEvent extends Equatable {
  const ProductListEvent();

  @override
  List<Object?> get props => [];
}

/// Petición de carga de productos
class LoadProducts extends ProductListEvent {
  final int page;

  const LoadProducts({this.page = 1});

  @override
  List<Object?> get props => [page];
}

/// Petición de actualización (pull-to-refresh)
class RefreshProducts extends ProductListEvent {
  /// Se completa al terminar la actualización, aunque la lista no cambie
  final Completer<void> completer;

  const RefreshProducts(this.completer);

  @override
  List<Object?> get props => [completer];
}

/// Carga de la página siguiente (paginación)
class LoadMoreProducts extends ProductListEvent {
  const LoadMoreProducts();
}

/// Filtrado por categoría
class FilterByCategory extends ProductListEvent {
  final String category;

  const FilterByCategory(this.category);

  @override
  List<Object?> get props => [category];
}

/// Búsqueda de productos
class SearchProductsRequested extends ProductListEvent {
  final String query;

  const SearchProductsRequested(this.query);

  @override
  List<Object?> get props => [query];
}
```

#### States

```dart
// lib/features/products/presentation/bloc/product_list/product_list_state.dart

import 'package:equatable/equatable.dart';
import '../../../domain/entities/product.dart';

abstract class ProductListState extends Equatable {
  const ProductListState();

  @override
  List<Object?> get props => [];
}

/// Estado inicial
class ProductListInitial extends ProductListState {}

/// Cargando
class ProductListLoading extends ProductListState {}

/// Productos cargados correctamente
class ProductListLoaded extends ProductListState {
  final List<Product> products;
  final int currentPage;
  final bool hasReachedMax;

  const ProductListLoaded({
    required this.products,
    this.currentPage = 1,
    this.hasReachedMax = false,
  });

  @override
  List<Object?> get props => [products, currentPage, hasReachedMax];

  /// CopyWith para modificaciones
  ProductListLoaded copyWith({
    List<Product>? products,
    int? currentPage,
    bool? hasReachedMax,
  }) {
    return ProductListLoaded(
      products: products ?? this.products,
      currentPage: currentPage ?? this.currentPage,
      hasReachedMax: hasReachedMax ?? this.hasReachedMax,
    );
  }
}

/// Carga de más productos (paginación)
class ProductListLoadingMore extends ProductListState {
  final List<Product> currentProducts;

  const ProductListLoadingMore(this.currentProducts);

  @override
  List<Object?> get props => [currentProducts];
}

/// Error de carga
class ProductListError extends ProductListState {
  final String message;

  const ProductListError(this.message);

  @override
  List<Object?> get props => [message];
}
```

#### BLoC

```dart
// lib/features/products/presentation/bloc/product_list/product_list_bloc.dart

import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../domain/usecases/get_products.dart';
import '../../../domain/usecases/search_products.dart';
import 'product_list_event.dart';
import 'product_list_state.dart';

class ProductListBloc extends Bloc<ProductListEvent, ProductListState> {
  final GetProducts getProducts;
  final SearchProducts searchProductsUseCase;

  ProductListBloc({
    required this.getProducts,
    required this.searchProductsUseCase,
  }) : super(ProductListInitial()) {
    on<LoadProducts>(_onLoadProducts);
    on<RefreshProducts>(_onRefreshProducts);
    on<LoadMoreProducts>(_onLoadMoreProducts);
    on<SearchProductsRequested>(_onSearchProducts);
  }

  Future<void> _onLoadProducts(
    LoadProducts event,
    Emitter<ProductListState> emit,
  ) async {
    emit(ProductListLoading());

    final result = await getProducts(page: event.page, limit: 20);

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: event.page,
        hasReachedMax: products.length < 20,
      )),
    );
  }

  Future<void> _onRefreshProducts(
    RefreshProducts event,
    Emitter<ProductListState> emit,
  ) async {
    // Recargar la primera página
    final result = await getProducts(page: 1, limit: 20);

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: 1,
        hasReachedMax: products.length < 20,
      )),
    );
    event.completer.complete();
  }

  Future<void> _onLoadMoreProducts(
    LoadMoreProducts event,
    Emitter<ProductListState> emit,
  ) async {
    final currentState = state;

    if (currentState is ProductListLoaded && !currentState.hasReachedMax) {
      // Indicar que se están cargando más
      emit(ProductListLoadingMore(currentState.products));

      final nextPage = currentState.currentPage + 1;
      final result = await getProducts(page: nextPage, limit: 20);

      result.fold(
        (failure) => emit(ProductListError(failure.message)),
        (newProducts) {
          // Fusionar con los productos existentes
          final allProducts = List.of(currentState.products)
            ..addAll(newProducts);

          emit(ProductListLoaded(
            products: allProducts,
            currentPage: nextPage,
            hasReachedMax: newProducts.length < 20,
          ));
        },
      );
    }
  }

  Future<void> _onSearchProducts(
    SearchProductsRequested event,
    Emitter<ProductListState> emit,
  ) async {
    emit(ProductListLoading());

    final result = await searchProductsUseCase(
      SearchProductsParams(query: event.query),
    );

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: 1,
        hasReachedMax: true, // Sin paginación en la búsqueda
      )),
    );
  }
}
```

### 2. Pages (pantallas)

```dart
// lib/features/products/presentation/pages/product_list_page.dart

import 'dart:async';

import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';
import '../../../../dependency_injection.dart';
import '../bloc/product_list/product_list_bloc.dart';
import '../bloc/product_list/product_list_event.dart';
import '../bloc/product_list/product_list_state.dart';
import '../widgets/product_grid.dart';
import '../widgets/product_search_bar.dart';

class ProductListPage extends StatelessWidget {
  const ProductListPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      // Crear el BLoC mediante la inyección de dependencias
      create: (_) => getIt<ProductListBloc>()..add(const LoadProducts()),
      child: const ProductListView(),
    );
  }
}

class ProductListView extends StatefulWidget {
  const ProductListView({super.key});

  @override
  State<ProductListView> createState() => _ProductListViewState();
}

class _ProductListViewState extends State<ProductListView> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_isBottom) {
      context.read<ProductListBloc>().add(const LoadMoreProducts());
    }
  }

  bool get _isBottom {
    if (!_scrollController.hasClients) return false;
    final maxScroll = _scrollController.position.maxScrollExtent;
    final currentScroll = _scrollController.offset;
    return currentScroll >= (maxScroll * 0.9);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Products'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: ProductSearchBar(
            onSearch: (query) {
              context
                  .read<ProductListBloc>()
                  .add(SearchProductsRequested(query));
            },
          ),
        ),
      ),
      body: BlocBuilder<ProductListBloc, ProductListState>(
        builder: (context, state) {
          if (state is ProductListLoading) {
            return const Center(child: CircularProgressIndicator());
          }

          if (state is ProductListError) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.error_outline, size: 64, color: Colors.red),
                  const SizedBox(height: 16),
                  Text(state.message),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: () {
                      context.read<ProductListBloc>().add(const LoadProducts());
                    },
                    child: const Text('Retry'),
                  ),
                ],
              ),
            );
          }

          if (state is ProductListLoaded || state is ProductListLoadingMore) {
            final products = state is ProductListLoaded
                ? state.products
                : (state as ProductListLoadingMore).currentProducts;

            return RefreshIndicator(
              onRefresh: () {
                final completer = Completer<void>();
                context.read<ProductListBloc>().add(RefreshProducts(completer));
                // El indicador permanece hasta que el BLoC termina la actualización
                return completer.future;
              },
              child: Column(
                children: [
                  Expanded(
                    child: ProductGrid(
                      products: products,
                      scrollController: _scrollController,
                    ),
                  ),
                  if (state is ProductListLoadingMore)
                    const Padding(
                      padding: EdgeInsets.all(8.0),
                      child: CircularProgressIndicator(),
                    ),
                ],
              ),
            );
          }

          return const Center(child: Text('No products'));
        },
      ),
    );
  }
}
```

### 3. Widgets reutilizables

```dart
// lib/features/products/presentation/widgets/product_card.dart

import 'package:cached_network_image/cached_network_image.dart';
import 'package:material_ui/material_ui.dart';
import '../../domain/entities/product.dart';

class ProductCard extends StatelessWidget {
  const ProductCard({
    super.key,
    required this.product,
    this.onTap,
  });

  final Product product;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Imagen
            Expanded(
              child: Hero(
                tag: 'product-${product.id}',
                child: CachedNetworkImage(
                  imageUrl: product.imageUrl,
                  fit: BoxFit.cover,
                  width: double.infinity,
                  placeholder: (context, url) => const Center(
                    child: CircularProgressIndicator(),
                  ),
                  errorWidget: (context, url, error) => const Icon(Icons.error),
                ),
              ),
            ),

            // Información
            Padding(
              padding: const EdgeInsets.all(8.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.name,
                    style: Theme.of(context).textTheme.titleMedium,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    product.formattedPrice,
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: Theme.of(context).colorScheme.primary,
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                  if (product.isLowStock) ...[
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.orange.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Only ${product.stock} left',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.orange.shade900,
                        ),
                      ),
                    ),
                  ],
                  if (!product.isInStock) ...[
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.red.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Out of stock',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.red.shade900,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
```

---

## Inyección de dependencias con get_it

```dart
// lib/dependency_injection.dart

import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:hive_ce/hive_ce.dart';
import 'package:internet_connection_checker/internet_connection_checker.dart';

import 'core/network/network_info.dart';
import 'features/products/data/datasources/product_local_datasource.dart';
import 'features/products/data/datasources/product_remote_datasource.dart';
import 'features/products/data/repositories/product_repository_impl.dart';
import 'features/products/domain/repositories/product_repository.dart';
import 'features/products/domain/usecases/get_products.dart';
import 'features/products/domain/usecases/search_products.dart';
import 'features/products/presentation/bloc/product_list/product_list_bloc.dart';

final getIt = GetIt.instance;

/// Configura todas las dependencias
Future<void> configureDependencies() async {
  // ===== CORE =====

  // Red
  getIt.registerLazySingleton<Dio>(() => createDio());
  getIt.registerLazySingleton<InternetConnectionChecker>(
    InternetConnectionChecker.createInstance,
  );
  getIt.registerLazySingleton<NetworkInfo>(
    () => NetworkInfoImpl(getIt()),
  );

  // ===== FUNCIONALIDAD PRODUCTOS =====

  // Data Sources
  final productBox = await Hive.openBox<Map<dynamic, dynamic>>('products');

  getIt.registerLazySingleton<ProductLocalDataSource>(
    () => ProductLocalDataSourceImpl(productBox: productBox),
  );

  getIt.registerLazySingleton<ProductRemoteDataSource>(
    () => ProductRemoteDataSource(getIt<Dio>()),
  );

  // Repository
  getIt.registerLazySingleton<ProductRepository>(
    () => ProductRepositoryImpl(
      remoteDataSource: getIt(),
      localDataSource: getIt(),
      networkInfo: getIt(),
    ),
  );

  // Use Cases
  getIt.registerLazySingleton(() => GetProducts(getIt()));
  getIt.registerLazySingleton(() => SearchProducts(getIt()));

  // BLoC
  getIt.registerFactory(
    () => ProductListBloc(
      getProducts: getIt(),
      searchProductsUseCase: getIt(),
    ),
  );
}

Dio createDio() {
  final dio = Dio(
    BaseOptions(
      baseUrl: 'https://api.example.com/v1',
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );

  // Interceptores
  dio.interceptors.add(LogInterceptor(
    requestBody: true,
    responseBody: true,
  ));

  return dio;
}
```

**Alternativa con injectable** (generación de código):

```yaml
# pubspec.yaml
dependencies:
  get_it: ^9.3.0
  injectable: ^3.0.0

dev_dependencies:
  injectable_generator: ^3.1.3
  build_runner: ^2.16.2
```

```dart
// lib/dependency_injection.dart
import 'package:get_it/get_it.dart';
import 'package:injectable/injectable.dart';

import 'dependency_injection.config.dart';

final getIt = GetIt.instance;

@InjectableInit()
Future<void> configureDependencies() async => getIt.init();

// En sus clases (anote cada dependencia de la misma forma):
@lazySingleton
class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDataSource remoteDataSource;
  final ProductLocalDataSource localDataSource;
  final NetworkInfo networkInfo;

  ProductRepositoryImpl({
    required this.remoteDataSource,
    required this.localDataSource,
    required this.networkInfo,
  });

  // ... implementación
}
```

---

## Resumen de responsabilidades

```
┌─────────────────────────────────────────────────────────┐
│ PRESENTATION                                            │
├─────────────────────────────────────────────────────────┤
│ - Mostrar la UI                                         │
│ - Gestionar las interacciones del usuario              │
│ - Enviar events al BLoC                                │
│ - Observar los states y reconstruir la UI              │
│ - Navegación                                            │
│                                                         │
│ NO DEBE:                                                │
│ - Contener lógica de negocio                           │
│ - Acceder directamente a las data sources              │
│ - Hacer llamadas HTTP                                  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DOMAIN                                                  │
├─────────────────────────────────────────────────────────┤
│ - Definir las entidades de negocio                     │
│ - Encapsular la lógica de negocio en los use cases    │
│ - Definir los contratos (interfaces)                   │
│ - Validaciones de negocio                               │
│                                                         │
│ NO DEBE:                                                │
│ - Depender de Flutter/Dart:ui                          │
│ - Conocer la implementación de los repositorios        │
│ - Gestionar la serialización JSON                      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DATA                                                    │
├─────────────────────────────────────────────────────────┤
│ - Implementar los repositorios                         │
│ - Gestionar las fuentes de datos (API, BD, caché)     │
│ - Mapear los datos (JSON ↔ Models ↔ Entities)         │
│ - Gestionar la caché y la sincronización               │
│ - Transformar las excepciones en Failures              │
│                                                         │
│ NO DEBE:                                                │
│ - Contener lógica de negocio                           │
│ - Conocer la capa de presentación                      │
└─────────────────────────────────────────────────────────┘
```

---

*Esta arquitectura garantiza una clara separación de responsabilidades, facilita las pruebas y permite una evolución progresiva del código.*
