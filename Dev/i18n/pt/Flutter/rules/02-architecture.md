# Arquitetura Flutter - Clean Architecture & Melhores Práticas

## Princípio Central

A arquitetura Flutter deve seguir os princípios de **Clean Architecture** popularizados por Robert C. Martin (Uncle Bob), adaptados ao contexto Flutter/Dart.

**Objetivos**:
- Separação de Responsabilidades
- Máxima testabilidade
- Independência de framework
- Independência de UI
- Independência de banco de dados
- Manutenibilidade e escalabilidade

---

## Visão Geral: Clean Architecture

### As 3 Camadas Principais

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION                          │
│  (UI, Gerenciamento de Estado, Navegação)              │
│                                                         │
│  - Pages (Telas)                                        │
│  - Widgets                                              │
│  - BLoC / Riverpod / Provider                          │
│  - View Models                                          │
│                                                         │
│  Depende de: DOMAIN                                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│                      DOMAIN                             │
│  (Lógica de Negócio, Entidades, Casos de Uso)          │
│                                                         │
│  - Entities (modelos puros de negócio)                 │
│  - Use Cases (lógica de negócio)                       │
│  - Interfaces de Repository                            │
│                                                         │
│  Depende de NADA (camada mais pura)                    │
└─────────────────────────────────────────────────────────┘
                         ↑
┌─────────────────────────────────────────────────────────┐
│                       DATA                              │
│  (Fontes de Dados, Repositories, Models)               │
│                                                         │
│  - Models (serialização)                               │
│  - Data Sources (Remote, Local)                        │
│  - Implementações de Repository                        │
│                                                         │
│  Depende de: DOMAIN (implementa interfaces)            │
└─────────────────────────────────────────────────────────┘
```

### Regra de Dependência

**CRUCIAL**: As dependências devem sempre apontar para dentro.

```
PRESENTATION → DOMAIN ← DATA
     ↓                    ↑
  Depende de          Depende de
```

---

## Estrutura Completa de Pastas

### Organização Recomendada

```
lib/
├── core/                           # Funcionalidades compartilhadas
│   ├── constants/                  # Constantes globais
│   │   ├── api_constants.dart
│   │   ├── app_constants.dart
│   │   └── storage_constants.dart
│   │
│   ├── errors/                     # Tratamento de erros
│   │   ├── exceptions.dart
│   │   └── failures.dart
│   │
│   ├── extensions/                 # Extensões Dart
│   │   ├── build_context_extension.dart
│   │   ├── date_time_extension.dart
│   │   └── string_extension.dart
│   │
│   ├── network/                    # Configuração de rede
│   │   ├── api_client.dart
│   │   ├── network_info.dart
│   │   └── interceptors/
│   │       ├── auth_interceptor.dart
│   │       └── logging_interceptor.dart
│   │
│   ├── theme/                      # Tema do app
│   │   ├── app_theme.dart
│   │   ├── colors.dart
│   │   ├── text_styles.dart
│   │   └── dimensions.dart
│   │
│   ├── utils/                      # Utilitários
│   │   ├── validators.dart
│   │   ├── formatters.dart
│   │   └── helpers.dart
│   │
│   └── widgets/                    # Widgets reutilizáveis
│       ├── app_button.dart
│       ├── app_text_field.dart
│       ├── loading_indicator.dart
│       └── error_widget.dart
│
├── features/                       # Funcionalidades de negócio
│   │
│   ├── authentication/             # Feature: Autenticação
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
│   ├── products/                   # Feature: Produtos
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
│   └── [other_features]/          # Outras features...
│
├── config/                         # Configuração
│   ├── routes/
│   │   ├── app_router.dart
│   │   └── route_names.dart
│   └── env/
│       ├── env.dart
│       └── env_config.dart
│
├── dependency_injection.dart       # Configuração de DI (get_it/injectable)
└── main.dart                       # Ponto de entrada
```

---

## Camada DOMAIN: O Núcleo do Negócio

### 1. Entities

**Papel**: Objetos puros de negócio, sem lógica de persistência ou apresentação.

**Características**:
- Imutáveis (prefira `@immutable` ou `@freezed`)
- Sem dependências externas
- Sem anotações JSON
- Igualdade baseada em conteúdo (use `Equatable`)

```dart
// lib/features/products/domain/entities/product.dart

import 'package:equatable/equatable.dart';

/// Representa um produto no domínio de negócio.
///
/// Esta classe é uma entidade pura sem dependências externas.
class Product extends Equatable {
  /// Identificador único do produto
  final String id;

  /// Nome do produto
  final String name;

  /// Descrição detalhada
  final String description;

  /// Preço em centavos (evita problemas com float)
  final int priceInCents;

  /// URL da imagem principal
  final String imageUrl;

  /// Categoria do produto
  final String category;

  /// Estoque disponível
  final int stock;

  /// Data de criação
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

  /// Retorna o preço formatado em euros
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  /// Indica se o produto está em estoque
  bool get isInStock => stock > 0;

  /// Indica se o estoque está baixo (< 10)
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

**Alternativa com Freezed** (recomendado para menos boilerplate):

```dart
// lib/features/products/domain/entities/product.dart

import 'package:freezed_annotation/freezed_annotation.dart';

part 'product.freezed.dart';

@freezed
abstract class Product with _$Product {
  const Product._(); // Construtor privado para métodos customizados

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

  // Getters customizados
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  bool get isInStock => stock > 0;
  bool get isLowStock => stock > 0 && stock < 10;
}
```

### 2. Interfaces de Repository

**Papel**: Contratos definindo como acessar dados, sem implementação.

**Características**:
- Classe abstrata ou interface pura
- Retorna `Either<Failure, Success>` (com fpdart) ou `Result<T>`
- Assíncrono com `Future`
- Nomenclatura: `[Entity]Repository`

```dart
// lib/features/products/domain/repositories/product_repository.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';

/// Interface para acessar dados de produtos.
///
/// Esta interface define o contrato que qualquer
/// implementação concreta do repositório de produtos deve respeitar.
abstract class ProductRepository {
  /// Recupera a lista de todos os produtos.
  ///
  /// Retorna [Right<List<Product>>] em caso de sucesso,
  /// ou [Left<Failure>] em caso de erro.
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  /// Recupera um produto pelo seu ID.
  ///
  /// Retorna [Right<Product>] se o produto existir,
  /// ou [Left<Failure>] se não encontrado ou erro.
  Future<Either<Failure, Product>> getProductById(String id);

  /// Busca produtos por nome ou descrição.
  ///
  /// [query]: Termo de busca
  /// [category]: Filtro opcional de categoria
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  });

  /// Recupera produtos de uma categoria específica.
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}
```

**Alternativa com Result<T>** (sem fpdart):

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

// Uso no repository
abstract class ProductRepository {
  Future<Result<List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  Future<Result<Product>> getProductById(String id);
}
```

### 3. Use Cases

**Papel**: Encapsular lógica de negócio para uma ação específica.

**Princípio**: Um Use Case = Uma ação de negócio

**Características**:
- Único método público: `call()`
- Recebe repository via injeção de dependência
- Contém validações e regras de negócio
- Nomenclatura: Verbo no infinitivo (GetProducts, CreateOrder, etc.)

```dart
// lib/features/products/domain/usecases/get_products.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Recupera a lista paginada de produtos.
///
/// Este use case gerencia a lógica de negócio para recuperar produtos,
/// incluindo validação de parâmetros.
class GetProducts {
  final ProductRepository repository;

  GetProducts(this.repository);

  /// Executa o use case.
  ///
  /// [page]: Número da página (começa em 1)
  /// [limit]: Número de itens por página (máx 100)
  ///
  /// Retorna [Right<List<Product>>] em caso de sucesso,
  /// ou [Left<Failure>] em caso de erro.
  Future<Either<Failure, List<Product>>> call({
    int page = 1,
    int limit = 20,
  }) async {
    // Validação de parâmetros de negócio
    if (page < 1) {
      return const Left(ValidationFailure('Página deve ser >= 1'));
    }

    if (limit < 1 || limit > 100) {
      return const Left(ValidationFailure('Limite deve estar entre 1 e 100'));
    }

    // Delegação ao repository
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

/// Parâmetros da busca de produtos.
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

/// Busca produtos segundo vários critérios.
class SearchProducts {
  final ProductRepository repository;

  SearchProducts(this.repository);

  Future<Either<Failure, List<Product>>> call(
    SearchProductsParams params,
  ) async {
    // Validação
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

    // Obter os produtos
    final result = await repository.searchProducts(
      query: params.query,
      category: params.category,
    );

    // Pós-processamento (filtragem no cliente, se necessário)
    return result.fold(
      (failure) => Left(failure),
      (products) {
        var filtered = products;

        // Filtro por preço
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

        // Filtro por estoque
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

## Camada DATA: acesso aos dados

### 1. Models (DTOs - Data Transfer Objects)

**Papel**: representação dos dados para serialização/desserialização.

**Características**:
- Anotações JSON
- Métodos `fromJson` / `toJson`
- Conversão de/para a Entity
- Pode conter lógica de mapeamento

```dart
// lib/features/products/data/models/product_model.dart

import 'package:freezed_annotation/freezed_annotation.dart';
import '../../domain/entities/product.dart';

part 'product_model.freezed.dart';
part 'product_model.g.dart';

/// Modelo de dados de Product com serialização JSON.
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

  /// Desserialização a partir de JSON
  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  /// Conversão para a entidade de domínio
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

  /// Criação a partir da entidade de domínio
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

**Tratamento de valores nulos da API**:

```dart
// Quando a API pode retornar null
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    String? description, // Anulável na API
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') String? imageUrl, // Anulável na API
    required String category,
    @Default(0) int stock, // Valor padrão
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description ?? '', // Valor padrão para a entidade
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

**Papel**: acesso direto às fontes de dados (API, banco local, cache).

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

/// Fonte de dados remota dos produtos (API).
@RestApi()
abstract class ProductRemoteDataSource {
  factory ProductRemoteDataSource(Dio dio, {String baseUrl}) =
      _ProductRemoteDataSource;

  /// Obtém a lista paginada de produtos
  @GET('/products')
  Future<List<ProductModel>> getProducts({
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });

  /// Obtém um produto pelo ID
  @GET('/products/{id}')
  Future<ProductModel> getProductById(@Path('id') String id);

  /// Busca de produtos
  @GET('/products/search')
  Future<List<ProductModel>> searchProducts({
    @Query('q') required String query,
    @Query('category') String? category,
  });

  /// Obtém os produtos de uma categoria
  @GET('/products/category/{category}')
  Future<List<ProductModel>> getProductsByCategory(
    @Path('category') String category, {
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });
}
```

**Alternativa sem Retrofit (Dio puro)**:

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface da fonte de dados remota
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

/// Implementação com Dio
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

#### Local Data Source (cache)

```dart
// lib/features/products/data/datasources/product_local_datasource.dart

import 'package:hive_ce/hive_ce.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface da fonte de dados local
abstract class ProductLocalDataSource {
  Future<List<ProductModel>> getCachedProducts();
  Future<void> cacheProducts(List<ProductModel> products);
  Future<ProductModel> getCachedProduct(String id);
  Future<void> cacheProduct(ProductModel product);
  Future<void> clearCache();
}

/// Implementação com Hive: produtos armazenados como maps JSON (sem TypeAdapter)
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
      // Limpar e armazenar novamente no cache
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

### 3. Implementação do Repository

**Papel**: orquestrar as data sources e implementar a interface do domínio.

**Responsabilidades**:
- Escolher entre remoto e local conforme o contexto
- Gerenciar o cache
- Converter as exceções em Failures
- Converter os Models em Entities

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

/// Implementação do repositório de produtos.
///
/// Orquestra as fontes de dados remota e local,
/// gerencia o cache e as estratégias offline-first.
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
      // Online: buscar na API e armazenar no cache
      try {
        final remoteProducts = await remoteDataSource.getProducts(
          page: page,
          limit: limit,
        );

        // Armazenar no cache apenas a primeira página
        if (page == 1) {
          await localDataSource.cacheProducts(remoteProducts);
        }

        // Converter os models em entities
        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      } catch (e) {
        return Left(ServerFailure('Unexpected error: $e'));
      }
    } else {
      // Offline: ler do cache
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

        // Armazenar o produto no cache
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
    // A busca precisa de conexão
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
      // Alternativa: filtrar o cache local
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

## Camada PRESENTATION: interface do usuário

### 1. Gerenciamento de estado com BLoC

**Padrão BLoC (Business Logic Component)**:
- Separar a lógica de negócio da UI
- Events → BLoC → States
- Fácil de testar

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

/// Pedido de carregamento dos produtos
class LoadProducts extends ProductListEvent {
  final int page;

  const LoadProducts({this.page = 1});

  @override
  List<Object?> get props => [page];
}

/// Pedido de atualização (pull-to-refresh)
class RefreshProducts extends ProductListEvent {
  /// Concluído quando a atualização termina, mesmo que a lista não mude
  final Completer<void> completer;

  const RefreshProducts(this.completer);

  @override
  List<Object?> get props => [completer];
}

/// Carregamento da próxima página (paginação)
class LoadMoreProducts extends ProductListEvent {
  const LoadMoreProducts();
}

/// Filtro por categoria
class FilterByCategory extends ProductListEvent {
  final String category;

  const FilterByCategory(this.category);

  @override
  List<Object?> get props => [category];
}

/// Busca de produtos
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

/// Carregando
class ProductListLoading extends ProductListState {}

/// Produtos carregados com sucesso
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

  /// CopyWith para alterações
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

/// Carregando mais produtos (paginação)
class ProductListLoadingMore extends ProductListState {
  final List<Product> currentProducts;

  const ProductListLoadingMore(this.currentProducts);

  @override
  List<Object?> get props => [currentProducts];
}

/// Erro de carregamento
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
    // Recarregar a primeira página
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
      // Sinalizar que mais produtos estão sendo carregados
      emit(ProductListLoadingMore(currentState.products));

      final nextPage = currentState.currentPage + 1;
      final result = await getProducts(page: nextPage, limit: 20);

      result.fold(
        (failure) => emit(ProductListError(failure.message)),
        (newProducts) {
          // Mesclar com os produtos existentes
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
        hasReachedMax: true, // Sem paginação na busca
      )),
    );
  }
}
```

### 2. Pages (telas)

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
      // Criar o BLoC via injeção de dependências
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
                // O indicador permanece até o BLoC concluir a atualização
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

### 3. Widgets reutilizáveis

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
            // Imagem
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

            // Informações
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

## Injeção de dependências com get_it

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

/// Configura todas as dependências
Future<void> configureDependencies() async {
  // ===== CORE =====

  // Rede
  getIt.registerLazySingleton<Dio>(() => createDio());
  getIt.registerLazySingleton<InternetConnectionChecker>(
    InternetConnectionChecker.createInstance,
  );
  getIt.registerLazySingleton<NetworkInfo>(
    () => NetworkInfoImpl(getIt()),
  );

  // ===== FUNCIONALIDADE PRODUTOS =====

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

**Alternativa com injectable** (geração de código):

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

// Nas suas classes (anote cada dependência da mesma forma):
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

  // ... implementação
}
```

---

## Resumo das responsabilidades

```
┌─────────────────────────────────────────────────────────┐
│ PRESENTATION                                            │
├─────────────────────────────────────────────────────────┤
│ - Exibir a UI                                           │
│ - Tratar as interações do usuário                      │
│ - Enviar events ao BLoC                                │
│ - Observar os states e reconstruir a UI                │
│ - Navegação                                             │
│                                                         │
│ NÃO DEVE:                                               │
│ - Conter lógica de negócio                             │
│ - Acessar as data sources diretamente                  │
│ - Fazer chamadas HTTP                                  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DOMAIN                                                  │
├─────────────────────────────────────────────────────────┤
│ - Definir as entidades de negócio                      │
│ - Encapsular a lógica de negócio nos use cases        │
│ - Definir os contratos (interfaces)                    │
│ - Validações de negócio                                 │
│                                                         │
│ NÃO DEVE:                                               │
│ - Depender de Flutter/Dart:ui                          │
│ - Conhecer a implementação dos repositórios            │
│ - Lidar com a serialização JSON                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DATA                                                    │
├─────────────────────────────────────────────────────────┤
│ - Implementar os repositórios                          │
│ - Gerenciar as fontes de dados (API, banco, cache)    │
│ - Mapear os dados (JSON ↔ Models ↔ Entities)          │
│ - Gerenciar o cache e a sincronização                  │
│ - Transformar as exceções em Failures                  │
│                                                         │
│ NÃO DEVE:                                               │
│ - Conter lógica de negócio                             │
│ - Conhecer a camada de apresentação                    │
└─────────────────────────────────────────────────────────┘
```

---

*Esta arquitetura garante uma separação clara de responsabilidades, facilita os testes e permite a evolução progressiva do código.*
