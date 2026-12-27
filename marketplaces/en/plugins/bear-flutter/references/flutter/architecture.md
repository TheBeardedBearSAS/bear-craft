# Flutter Architecture - Clean Architecture & Best Practices

## Core Principle

Flutter architecture must follow **Clean Architecture** principles popularized by Robert C. Martin (Uncle Bob), adapted to the Flutter/Dart context.

**Objectives**:
- Separation of Concerns
- Maximum testability
- Framework independence
- UI independence
- Database independence
- Maintainability and scalability

---

## Overview: Clean Architecture

### The 3 Main Layers

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION                          │
│  (UI, State Management, Navigation)                     │
│                                                         │
│  - Pages (Screens)                                      │
│  - Widgets                                              │
│  - BLoC / Riverpod / Provider                          │
│  - View Models                                          │
│                                                         │
│  Depends on: DOMAIN                                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│                      DOMAIN                             │
│  (Business Logic, Entities, Use Cases)                  │
│                                                         │
│  - Entities (pure business models)                     │
│  - Use Cases (business logic)                          │
│  - Repository Interfaces                               │
│                                                         │
│  Depends on NOTHING (purest layer)                     │
└─────────────────────────────────────────────────────────┘
                         ↑
┌─────────────────────────────────────────────────────────┐
│                       DATA                              │
│  (Data Sources, Repositories, Models)                   │
│                                                         │
│  - Models (serialization)                              │
│  - Data Sources (Remote, Local)                        │
│  - Repository Implementations                          │
│                                                         │
│  Depends on: DOMAIN (implements interfaces)            │
└─────────────────────────────────────────────────────────┘
```

### Dependency Rule

**CRUCIAL**: Dependencies must always point inward.

```
PRESENTATION → DOMAIN ← DATA
     ↓                    ↑
  Depends on          Depends on
```

---

## Complete Folder Structure

### Recommended Organization

```
lib/
├── core/                           # Shared functionality
│   ├── constants/                  # Global constants
│   │   ├── api_constants.dart
│   │   ├── app_constants.dart
│   │   └── storage_constants.dart
│   │
│   ├── errors/                     # Error handling
│   │   ├── exceptions.dart
│   │   └── failures.dart
│   │
│   ├── extensions/                 # Dart extensions
│   │   ├── build_context_extension.dart
│   │   ├── date_time_extension.dart
│   │   └── string_extension.dart
│   │
│   ├── network/                    # Network configuration
│   │   ├── api_client.dart
│   │   ├── network_info.dart
│   │   └── interceptors/
│   │       ├── auth_interceptor.dart
│   │       └── logging_interceptor.dart
│   │
│   ├── theme/                      # App theme
│   │   ├── app_theme.dart
│   │   ├── colors.dart
│   │   ├── text_styles.dart
│   │   └── dimensions.dart
│   │
│   ├── utils/                      # Utilities
│   │   ├── validators.dart
│   │   ├── formatters.dart
│   │   └── helpers.dart
│   │
│   └── widgets/                    # Reusable widgets
│       ├── app_button.dart
│       ├── app_text_field.dart
│       ├── loading_indicator.dart
│       └── error_widget.dart
│
├── features/                       # Business features
│   │
│   ├── authentication/             # Feature: Authentication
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
│   ├── products/                   # Feature: Products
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
│   └── [other_features]/          # Other features...
│
├── config/                         # Configuration
│   ├── routes/
│   │   ├── app_router.dart
│   │   └── route_names.dart
│   └── env/
│       ├── env.dart
│       └── env_config.dart
│
├── dependency_injection.dart       # DI Configuration (get_it/injectable)
└── main.dart                       # Entry point
```

---

## DOMAIN Layer: The Business Core

### 1. Entities

**Role**: Pure business objects, without persistence or presentation logic.

**Characteristics**:
- Immutable (prefer `@immutable` or `@freezed`)
- No external dependencies
- No JSON annotations
- Content-based equality (use `Equatable`)

```dart
// lib/features/products/domain/entities/product.dart

import 'package:equatable/equatable.dart';

/// Represents a product in the business domain.
///
/// This class is a pure entity with no external dependencies.
class Product extends Equatable {
  /// Unique identifier of the product
  final String id;

  /// Product name
  final String name;

  /// Detailed description
  final String description;

  /// Price in cents (avoids float issues)
  final int priceInCents;

  /// Main image URL
  final String imageUrl;

  /// Product category
  final String category;

  /// Available stock
  final int stock;

  /// Creation date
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

  /// Returns the formatted price in euros
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  /// Indicates if the product is in stock
  bool get isInStock => stock > 0;

  /// Indicates if stock is low (< 10)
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

**Alternative with Freezed** (recommended for less boilerplate):

```dart
// lib/features/products/domain/entities/product.dart

import 'package:freezed_annotation/freezed_annotation.dart';

part 'product.freezed.dart';

@freezed
abstract class Product with _$Product {
  const Product._(); // Private constructor for custom methods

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

  // Custom getters
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  bool get isInStock => stock > 0;
  bool get isLowStock => stock > 0 && stock < 10;
}
```

### 2. Repository Interfaces

**Role**: Contracts defining how to access data, without implementation.

**Characteristics**:
- Abstract class or pure interface
- Return `Either<Failure, Success>` (with **fpdart** — `dartz` is unmaintained) or the native `Result<T>` sealed class (recommended)
- Async with `Future`
- Naming: `[Entity]Repository`

```dart
// lib/features/products/domain/repositories/product_repository.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';

/// Interface for accessing product data.
///
/// This interface defines the contract that any
/// concrete implementation of the product repository must respect.
abstract class ProductRepository {
  /// Retrieves the list of all products.
  ///
  /// Returns [Right<List<Product>>] on success,
  /// or [Left<Failure>] on error.
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  /// Retrieves a product by its ID.
  ///
  /// Returns [Right<Product>] if the product exists,
  /// or [Left<Failure>] if not found or error.
  Future<Either<Failure, Product>> getProductById(String id);

  /// Searches products by name or description.
  ///
  /// [query]: Search term
  /// [category]: Optional category filter
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  });

  /// Retrieves products from a specific category.
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}
```

**Alternative with Result<T>** (native sealed class — recommended for Dart 3.x):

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

// Usage in repository
abstract class ProductRepository {
  Future<Result<List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  Future<Result<Product>> getProductById(String id);
}
```

### 3. Use Cases

**Role**: Encapsulate business logic for a specific action.

**Principle**: One Use Case = One business action

**Characteristics**:
- Single public method: `call()`
- Takes repository via dependency injection
- Contains validations and business rules
- Naming: Verb in infinitive (GetProducts, CreateOrder, etc.)

```dart
// lib/features/products/domain/usecases/get_products.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Retrieves the paginated list of products.
///
/// This use case handles the business logic for retrieving products,
/// including parameter validation.
class GetProducts {
  final ProductRepository repository;

  GetProducts(this.repository);

  /// Executes the use case.
  ///
  /// [page]: Page number (starts at 1)
  /// [limit]: Number of items per page (max 100)
  ///
  /// Returns [Right<List<Product>>] on success,
  /// or [Left<Failure>] on error.
  Future<Either<Failure, List<Product>>> call({
    int page = 1,
    int limit = 20,
  }) async {
    // Business parameter validation
    if (page < 1) {
      return const Left(ValidationFailure('Page must be >= 1'));
    }

    if (limit < 1 || limit > 100) {
      return const Left(ValidationFailure('Limit must be between 1 and 100'));
    }

    // Delegation to repository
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

/// Parameters of the product search.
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

/// Searches products by several criteria.
class SearchProducts {
  final ProductRepository repository;

  SearchProducts(this.repository);

  Future<Either<Failure, List<Product>>> call(
    SearchProductsParams params,
  ) async {
    // Validation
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

    // Fetch the products
    final result = await repository.searchProducts(
      query: params.query,
      category: params.category,
    );

    // Post-processing (client-side filtering if needed)
    return result.fold(
      (failure) => Left(failure),
      (products) {
        var filtered = products;

        // Price filter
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

        // Stock filter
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

## DATA Layer: Data Access

### 1. Models (DTOs - Data Transfer Objects)

**Role**: Data representation for serialization/deserialization.

**Characteristics**:
- JSON annotations
- `fromJson` / `toJson` methods
- Conversion to/from the Entity
- May contain mapping logic

```dart
// lib/features/products/data/models/product_model.dart

import 'package:freezed_annotation/freezed_annotation.dart';
import '../../domain/entities/product.dart';

part 'product_model.freezed.dart';
part 'product_model.g.dart';

/// Data model of Product with JSON serialization.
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

  /// Deserialization from JSON
  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  /// Conversion to the domain entity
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

  /// Creation from the domain entity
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

**Handling nullable API values**:

```dart
// When the API may return null
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    String? description, // Nullable in the API
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') String? imageUrl, // Nullable in the API
    required String category,
    @Default(0) int stock, // Default value
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description ?? '', // Default value for the entity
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

**Role**: Direct access to data sources (API, local database, cache).

**Types**:
- `RemoteDataSource`: REST API, GraphQL, etc.
- `LocalDataSource`: SQLite, Hive, SharedPreferences, etc.

#### Remote Data Source (API)

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';
import '../models/product_model.dart';

part 'product_remote_datasource.g.dart';

/// Remote data source of the products (API).
@RestApi()
abstract class ProductRemoteDataSource {
  factory ProductRemoteDataSource(Dio dio, {String baseUrl}) =
      _ProductRemoteDataSource;

  /// Fetches the paginated product list
  @GET('/products')
  Future<List<ProductModel>> getProducts({
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });

  /// Fetches a product by ID
  @GET('/products/{id}')
  Future<ProductModel> getProductById(@Path('id') String id);

  /// Product search
  @GET('/products/search')
  Future<List<ProductModel>> searchProducts({
    @Query('q') required String query,
    @Query('category') String? category,
  });

  /// Fetches the products of a category
  @GET('/products/category/{category}')
  Future<List<ProductModel>> getProductsByCategory(
    @Path('category') String category, {
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });
}
```

**Alternative without Retrofit (plain Dio)**:

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface of the remote data source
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

/// Dio implementation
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

#### Local Data Source (Cache)

```dart
// lib/features/products/data/datasources/product_local_datasource.dart

import 'package:hive_ce/hive_ce.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface of the local data source
abstract class ProductLocalDataSource {
  Future<List<ProductModel>> getCachedProducts();
  Future<void> cacheProducts(List<ProductModel> products);
  Future<ProductModel> getCachedProduct(String id);
  Future<void> cacheProduct(ProductModel product);
  Future<void> clearCache();
}

/// Hive implementation: products are stored as JSON maps (no TypeAdapter)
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
      // Clear and cache again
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

### 3. Repository Implementation

**Role**: Orchestrate the data sources and implement the domain interface.

**Responsibilities**:
- Choose remote or local depending on the context
- Manage the cache
- Map exceptions to Failures
- Convert Models to Entities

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

/// Implementation of the product repository.
///
/// Orchestrates the remote and local data sources,
/// manages the cache and offline-first strategies.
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
      // Online: fetch from the API and cache
      try {
        final remoteProducts = await remoteDataSource.getProducts(
          page: page,
          limit: limit,
        );

        // Cache the first page only
        if (page == 1) {
          await localDataSource.cacheProducts(remoteProducts);
        }

        // Convert models to entities
        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      } catch (e) {
        return Left(ServerFailure('Unexpected error: $e'));
      }
    } else {
      // Offline: read from the cache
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

        // Cache the product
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
    // Search needs a connection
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
      // Fallback: filter the local cache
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

## PRESENTATION Layer: User Interface

### 1. State Management with BLoC

**BLoC (Business Logic Component) pattern**:
- Separate business logic from the UI
- Events → BLoC → States
- Easy to test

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

/// Product load request
class LoadProducts extends ProductListEvent {
  final int page;

  const LoadProducts({this.page = 1});

  @override
  List<Object?> get props => [page];
}

/// Refresh request (pull-to-refresh)
class RefreshProducts extends ProductListEvent {
  /// Completed when the refresh is over, even if the list did not change
  final Completer<void> completer;

  const RefreshProducts(this.completer);

  @override
  List<Object?> get props => [completer];
}

/// Next page load (pagination)
class LoadMoreProducts extends ProductListEvent {
  const LoadMoreProducts();
}

/// Filter by category
class FilterByCategory extends ProductListEvent {
  final String category;

  const FilterByCategory(this.category);

  @override
  List<Object?> get props => [category];
}

/// Product search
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

/// Initial state
class ProductListInitial extends ProductListState {}

/// Loading
class ProductListLoading extends ProductListState {}

/// Products loaded successfully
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

  /// CopyWith for changes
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

/// Loading more products (pagination)
class ProductListLoadingMore extends ProductListState {
  final List<Product> currentProducts;

  const ProductListLoadingMore(this.currentProducts);

  @override
  List<Object?> get props => [currentProducts];
}

/// Loading error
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
    // Reload the first page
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
      // Signal that more products are loading
      emit(ProductListLoadingMore(currentState.products));

      final nextPage = currentState.currentPage + 1;
      final result = await getProducts(page: nextPage, limit: 20);

      result.fold(
        (failure) => emit(ProductListError(failure.message)),
        (newProducts) {
          // Merge with the existing products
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
        hasReachedMax: true, // No pagination for search
      )),
    );
  }
}
```

### 2. Pages (Screens)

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
      // Create the BLoC through DI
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
                // The spinner stays until the BLoC completes the refresh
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

### 3. Reusable widgets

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
            // Image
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

            // Info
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

## Dependency Injection with get_it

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

/// Configures every dependency
Future<void> configureDependencies() async {
  // ===== CORE =====

  // Network
  getIt.registerLazySingleton<Dio>(() => createDio());
  getIt.registerLazySingleton<InternetConnectionChecker>(
    InternetConnectionChecker.createInstance,
  );
  getIt.registerLazySingleton<NetworkInfo>(
    () => NetworkInfoImpl(getIt()),
  );

  // ===== PRODUCTS FEATURE =====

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

  // Interceptors
  dio.interceptors.add(LogInterceptor(
    requestBody: true,
    responseBody: true,
  ));

  return dio;
}
```

**Alternative with injectable** (code generation):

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

// In your classes (annotate every dependency the same way):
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

  // ... implementation
}
```

---

## Summary of Responsibilities

```
┌─────────────────────────────────────────────────────────┐
│ PRESENTATION                                            │
├─────────────────────────────────────────────────────────┤
│ - Display the UI                                        │
│ - Handle user interactions                             │
│ - Dispatch events to the BLoC                          │
│ - Watch states and rebuild the UI                      │
│ - Navigation                                            │
│                                                         │
│ MUST NOT:                                               │
│ - Contain business logic                               │
│ - Access data sources directly                         │
│ - Make HTTP calls                                      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DOMAIN                                                  │
├─────────────────────────────────────────────────────────┤
│ - Define business entities                             │
│ - Encapsulate business logic in use cases             │
│ - Define contracts (interfaces)                        │
│ - Business validations                                  │
│                                                         │
│ MUST NOT:                                               │
│ - Depend on Flutter/Dart:ui                            │
│ - Know the repository implementations                  │
│ - Handle JSON serialization                            │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DATA                                                    │
├─────────────────────────────────────────────────────────┤
│ - Implement the repositories                           │
│ - Manage data sources (API, database, cache)          │
│ - Map data (JSON ↔ Models ↔ Entities)                 │
│ - Manage cache and synchronization                     │
│ - Turn exceptions into Failures                        │
│                                                         │
│ MUST NOT:                                               │
│ - Contain business logic                               │
│ - Know the presentation layer                          │
└─────────────────────────────────────────────────────────┘
```

---

*This architecture ensures clear separation of responsibilities, facilitates testing, and allows for progressive code evolution.*
