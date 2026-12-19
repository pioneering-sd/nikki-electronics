export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      authenticity_codes: {
        Row: {
          check_count: number
          code: string
          created_at: string
          first_checked_at: string | null
          product_name: string
          source: string
        }
        ComputedFields: never
        Insert: {
          check_count?: number
          code: string
          created_at?: string
          first_checked_at?: string | null
          product_name?: string
          source?: string
        }
        Update: {
          check_count?: number
          code?: string
          created_at?: string
          first_checked_at?: string | null
          product_name?: string
          source?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          body: string
          created_at: string
          cta_label: string
          cta_url: string
          ends_at: string | null
          id: string
          image_path: string | null
          is_active: boolean
          placement: string
          position: number
          source: string
          starts_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          cta_label?: string
          cta_url?: string
          ends_at?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          placement: string
          position?: number
          source?: string
          starts_at?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          cta_label?: string
          cta_url?: string
          ends_at?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          placement?: string
          position?: number
          source?: string
          starts_at?: string | null
          title?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string
          id: string
          logo_path: string | null
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          logo_path?: string | null
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          logo_path?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      catalogues: {
        Row: {
          category: string
          file_path: string
          id: string
          is_published: boolean
          position: number
          size_bytes: number
          source: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          file_path: string
          id?: string
          is_published?: boolean
          position?: number
          size_bytes: number
          source?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          file_path?: string
          id?: string
          is_published?: boolean
          position?: number
          size_bytes?: number
          source?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string
          id: string
          image_path: string | null
          name: string
          parent_id: string | null
          seo_description: string | null
          seo_title: string | null
          singular_name: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          name: string
          parent_id?: string | null
          seo_description?: string | null
          seo_title?: string | null
          singular_name?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          name?: string
          parent_id?: string | null
          seo_description?: string | null
          seo_title?: string | null
          singular_name?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_enquiries: {
        Row: {
          cart_lines: Json | null
          country_code: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          type: string
          vehicle: string
        }
        ComputedFields: never
        Insert: {
          cart_lines?: Json | null
          country_code: string
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          type?: string
          vehicle?: string
        }
        Update: {
          cart_lines?: Json | null
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          type?: string
          vehicle?: string
        }
        Relationships: []
      }
      countries: {
        Row: {
          currency_code: string
          iso2: string
          name: string
          ships_to: boolean
        }
        ComputedFields: never
        Insert: {
          currency_code: string
          iso2: string
          name: string
          ships_to?: boolean
        }
        Update: {
          currency_code?: string
          iso2?: string
          name?: string
          ships_to?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "countries_currency_code_fkey"
            columns: ["currency_code"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      currencies: {
        Row: {
          code: string
          decimals: number
          name: string
          rate_per_usd: number
          symbol: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          decimals: number
          name: string
          rate_per_usd: number
          symbol: string
          updated_at?: string
        }
        Update: {
          code?: string
          decimals?: number
          name?: string
          rate_per_usd?: number
          symbol?: string
          updated_at?: string
        }
        Relationships: []
      }
      dealer_enquiries: {
        Row: {
          business_type: string
          company: string
          contact_name: string
          country_code: string
          created_at: string
          email: string
          id: string
          interests: string[]
          message: string
          phone: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          business_type: string
          company: string
          contact_name: string
          country_code: string
          created_at?: string
          email: string
          id?: string
          interests?: string[]
          message?: string
          phone: string
          status?: string
          type?: string
        }
        Update: {
          business_type?: string
          company?: string
          contact_name?: string
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          interests?: string[]
          message?: string
          phone?: string
          status?: string
          type?: string
        }
        Relationships: []
      }
      dealers: {
        Row: {
          address: string
          city: string
          country_code: string
          created_at: string
          email: string
          id: string
          is_published: boolean
          lat: number | null
          lng: number | null
          name: string
          phone: string
          position: number
          region: string
          source: string
          type: string
          website: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city: string
          country_code: string
          created_at?: string
          email?: string
          id?: string
          is_published?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          phone?: string
          position?: number
          region: string
          source?: string
          type?: string
          website?: string
          whatsapp?: string
        }
        Update: {
          address?: string
          city?: string
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          is_published?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          phone?: string
          position?: number
          region?: string
          source?: string
          type?: string
          website?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "dealers_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["iso2"]
          },
        ]
      }
      faqs: {
        Row: {
          answer_md: string
          created_at: string
          group: string
          id: string
          is_published: boolean
          position: number
          question: string
          source: string
        }
        ComputedFields: never
        Insert: {
          answer_md: string
          created_at?: string
          group: string
          id?: string
          is_published?: boolean
          position?: number
          question: string
          source?: string
        }
        Update: {
          answer_md?: string
          created_at?: string
          group?: string
          id?: string
          is_published?: boolean
          position?: number
          question?: string
          source?: string
        }
        Relationships: []
      }
      notify_requests: {
        Row: {
          country_code: string
          created_at: string
          email: string
          id: string
          product_slug: string
          status: string
          variant_id: string
          variant_label: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          email: string
          id?: string
          product_slug: string
          status?: string
          variant_id: string
          variant_label?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          product_slug?: string
          status?: string
          variant_id?: string
          variant_label?: string
        }
        Relationships: []
      }
      product_box_contents: {
        Row: {
          id: string
          item: string
          position: number
          product_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          item: string
          position?: number
          product_id: string
        }
        Update: {
          id?: string
          item?: string
          position?: number
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_box_contents_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          category_id: string
          is_primary: boolean
          product_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          is_primary?: boolean
          product_id: string
        }
        Update: {
          category_id?: string
          is_primary?: boolean
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_country_prices: {
        Row: {
          amount_minor: number
          country_code: string
          currency_code: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          country_code: string
          currency_code: string
          variant_id: string
        }
        Update: {
          amount_minor?: number
          country_code?: string
          currency_code?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_prices_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_documents: {
        Row: {
          created_at: string
          file_path: string
          id: string
          is_published: boolean
          position: number
          product_id: string
          size_bytes: number
          source: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          is_published?: boolean
          position?: number
          product_id: string
          size_bytes: number
          source?: string
          title: string
          type: string
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          is_published?: boolean
          position?: number
          product_id?: string
          size_bytes?: number
          source?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_documents_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt: string
          content_hash: string | null
          fit: string
          height: number
          id: string
          is_published: boolean
          kind: Database["public"]["Enums"]["product_image_kind"]
          position: number
          product_id: string
          source_url: string | null
          storage_path: string
          variant_id: string | null
          width: number
        }
        ComputedFields: never
        Insert: {
          alt?: string
          content_hash?: string | null
          fit?: string
          height: number
          id?: string
          is_published?: boolean
          kind?: Database["public"]["Enums"]["product_image_kind"]
          position?: number
          product_id: string
          source_url?: string | null
          storage_path: string
          variant_id?: string | null
          width: number
        }
        Update: {
          alt?: string
          content_hash?: string | null
          fit?: string
          height?: number
          id?: string
          is_published?: boolean
          kind?: Database["public"]["Enums"]["product_image_kind"]
          position?: number
          product_id?: string
          source_url?: string | null
          storage_path?: string
          variant_id?: string | null
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_options: {
        Row: {
          control: string
          id: string
          name: string
          option_values: string[]
          position: number
          product_id: string
          swatches: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          control?: string
          id?: string
          name: string
          option_values?: string[]
          position?: number
          product_id: string
          swatches?: NonNullable<Json>
        }
        Update: {
          control?: string
          id?: string
          name?: string
          option_values?: string[]
          position?: number
          product_id?: string
          swatches?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "product_options_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_specs: {
        Row: {
          id: string
          label: string
          position: number
          product_id: string
          spec_group: string
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          position?: number
          product_id: string
          spec_group?: string
          value: string
        }
        Update: {
          id?: string
          label?: string
          position?: number
          product_id?: string
          spec_group?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_specs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          available: boolean
          compare_at_usd_minor: number | null
          created_at: string
          id: string
          lead_time_note: string | null
          options: NonNullable<Json>
          position: number
          price_usd_minor: number
          product_id: string
          sku: string | null
          source_variant_id: string | null
          weight_grams: number | null
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          compare_at_usd_minor?: number | null
          created_at?: string
          id?: string
          lead_time_note?: string | null
          options?: NonNullable<Json>
          position?: number
          price_usd_minor: number
          product_id: string
          sku?: string | null
          source_variant_id?: string | null
          weight_grams?: number | null
        }
        Update: {
          available?: boolean
          compare_at_usd_minor?: number | null
          created_at?: string
          id?: string
          lead_time_note?: string | null
          options?: NonNullable<Json>
          position?: number
          price_usd_minor?: number
          product_id?: string
          sku?: string | null
          source_variant_id?: string | null
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_videos: {
        Row: {
          created_at: string
          file_path: string | null
          id: string
          is_published: boolean
          position: number
          poster_path: string | null
          product_id: string
          source: string
          title: string
          youtube_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path?: string | null
          id?: string
          is_published?: boolean
          position?: number
          poster_path?: string | null
          product_id: string
          source?: string
          title: string
          youtube_id?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string | null
          id?: string
          is_published?: boolean
          position?: number
          poster_path?: string | null
          product_id?: string
          source?: string
          title?: string
          youtube_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_videos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          adapters: string[]
          availability: Database["public"]["Enums"]["product_availability"]
          base_price_usd_minor: number
          brand_id: string
          compare_at_usd_minor: number | null
          created_at: string
          description_md: string
          features: NonNullable<Json>
          fitment: string[]
          id: string
          is_best_seller: boolean
          is_featured: boolean
          is_published: boolean
          key_specs: string
          manually_edited: boolean
          max_price_usd_minor: number
          search_keywords: string
          search_vector: unknown
          seo_description: string | null
          seo_title: string | null
          short_description: string
          sizes: string[]
          sizes_in_stock: string[]
          slug: string
          sort_weight: number
          source: Database["public"]["Enums"]["product_source"]
          source_handle: string | null
          source_product_id: string | null
          source_synced_at: string | null
          source_title: string | null
          source_url: string | null
          title: string
          updated_at: string
          warranty: string
        }
        ComputedFields: never
        Insert: {
          adapters?: string[]
          availability?: Database["public"]["Enums"]["product_availability"]
          base_price_usd_minor?: number
          brand_id: string
          compare_at_usd_minor?: number | null
          created_at?: string
          description_md?: string
          features?: NonNullable<Json>
          fitment?: string[]
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_published?: boolean
          key_specs?: string
          manually_edited?: boolean
          max_price_usd_minor?: number
          search_keywords?: string
          search_vector?: never
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string
          sizes?: string[]
          sizes_in_stock?: string[]
          slug: string
          sort_weight?: number
          source?: Database["public"]["Enums"]["product_source"]
          source_handle?: string | null
          source_product_id?: string | null
          source_synced_at?: string | null
          source_title?: string | null
          source_url?: string | null
          title: string
          updated_at?: string
          warranty?: string
        }
        Update: {
          adapters?: string[]
          availability?: Database["public"]["Enums"]["product_availability"]
          base_price_usd_minor?: number
          brand_id?: string
          compare_at_usd_minor?: number | null
          created_at?: string
          description_md?: string
          features?: NonNullable<Json>
          fitment?: string[]
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_published?: boolean
          key_specs?: string
          manually_edited?: boolean
          max_price_usd_minor?: number
          search_keywords?: string
          search_vector?: never
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string
          sizes?: string[]
          sizes_in_stock?: string[]
          slug?: string
          sort_weight?: number
          source?: Database["public"]["Enums"]["product_source"]
          source_handle?: string | null
          source_product_id?: string | null
          source_synced_at?: string | null
          source_title?: string | null
          source_url?: string | null
          title?: string
          updated_at?: string
          warranty?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          resets_at: string
        }
        ComputedFields: never
        Insert: {
          hits: number
          key: string
          resets_at: string
        }
        Update: {
          hits?: number
          key?: string
          resets_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          product_id: string
          rating: number
          source: string
          status: string
          title: string
          verified_purchase: boolean
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body?: string
          created_at?: string
          id?: string
          product_id: string
          rating: number
          source?: string
          status?: string
          title?: string
          verified_purchase?: boolean
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          source?: string
          status?: string
          title?: string
          verified_purchase?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          source: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          source?: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          source?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      site_videos: {
        Row: {
          created_at: string
          id: string
          is_published: boolean
          note: string
          position: number
          poster_path: string | null
          source: string
          title: string
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_published?: boolean
          note?: string
          position?: number
          poster_path?: string | null
          source?: string
          title: string
          youtube_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_published?: boolean
          note?: string
          position?: number
          poster_path?: string | null
          source?: string
          title?: string
          youtube_id?: string
        }
        Relationships: []
      }
      vehicle_fitments: {
        Row: {
          adapter: string
          id: string
          note: string
          position: string
          size: string
          source: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          adapter?: string
          id?: string
          note?: string
          position: string
          size: string
          source?: string
          vehicle_id: string
        }
        Update: {
          adapter?: string
          id?: string
          note?: string
          position?: string
          size?: string
          source?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_fitments_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          id: string
          make: string
          model: string
          source: string
          year_from: number
          year_to: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          make: string
          model: string
          source?: string
          year_from: number
          year_to: number
        }
        Update: {
          id?: string
          make?: string
          model?: string
          source?: string
          year_from?: number
          year_to?: number
        }
        Relationships: []
      }
      warranty_registrations: {
        Row: {
          country_code: string
          created_at: string
          email: string
          id: string
          invoice_path: string | null
          name: string
          product: string
          purchase_date: string
          serial_or_order: string
          status: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          email: string
          id?: string
          invoice_path?: string | null
          name: string
          product: string
          purchase_date: string
          serial_or_order: string
          status?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          invoice_path?: string | null
          name?: string
          product?: string
          purchase_date?: string
          serial_or_order?: string
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_authenticity_code: { Args: { input: string }; Returns: string }
      clear_sample_content: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      import_product: { Args: { payload: Json }; Returns: string }
      is_studio_edit: { Args: Record<PropertyKey, never>; Returns: boolean }
      match_products: {
        Args: { category: string; q: string }
        Returns: {
          adapters: string[]
          availability: Database["public"]["Enums"]["product_availability"]
          base_price_usd_minor: number
          brand_id: string
          compare_at_usd_minor: number | null
          created_at: string
          description_md: string
          features: NonNullable<Json>
          fitment: string[]
          id: string
          is_best_seller: boolean
          is_featured: boolean
          is_published: boolean
          key_specs: string
          manually_edited: boolean
          max_price_usd_minor: number
          search_keywords: string
          search_vector: unknown
          seo_description: string | null
          seo_title: string | null
          short_description: string
          sizes: string[]
          sizes_in_stock: string[]
          slug: string
          sort_weight: number
          source: Database["public"]["Enums"]["product_source"]
          source_handle: string | null
          source_product_id: string | null
          source_synced_at: string | null
          source_title: string | null
          source_url: string | null
          title: string
          updated_at: string
          warranty: string
        }[]
        SetofOptions: {
          from: "*"
          to: "products"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      product_detail: { Args: { product_slug: string }; Returns: Json }
      product_extras: { Args: { product_slug: string }; Returns: Json }
      product_facets: {
        Args: { best_sellers?: boolean; category?: string; q?: string }
        Returns: Json
      }
      refresh_product_rollups: {
        Args: { product_ids: string[] }
        Returns: undefined
      }
      search_products: {
        Args: {
          adapter?: string[]
          best_sellers?: boolean
          brand?: string[]
          category?: string
          in_stock?: boolean
          max_price?: number
          min_price?: number
          page?: number
          page_size?: number
          q?: string
          size?: string[]
          sort?: string
          top_categories?: string[]
        }
        Returns: {
          adapters: string[]
          availability: Database["public"]["Enums"]["product_availability"]
          base_price_usd_minor: number
          brand_name: string
          brand_slug: string
          category_name: string
          category_slug: string
          created_at: string
          id: string
          image_alt: string
          image_fit: string
          image_height: number
          image_path: string
          image_width: number
          is_best_seller: boolean
          key_specs: string
          max_price_usd_minor: number
          parent_name: string
          parent_slug: string
          short_description: string
          sizes: string[]
          sizes_in_stock: string[]
          slug: string
          title: string
          total_count: number
        }[]
      }
      take_rate_limit: {
        Args: { limit_key: string; max_hits: number; window_seconds: number }
        Returns: boolean
      }
      vehicle_fitment: {
        Args: {
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }
        Returns: {
          adapter: string
          is_sample: boolean
          note: string
          position: string
          size: string
        }[]
      }
      vehicle_options: {
        Args: Record<PropertyKey, never>
        Returns: {
          make: string
          model: string
          year_from: number
          year_to: number
        }[]
      }
      vehicles_for_sizes: {
        Args: {
          max_rows?: number
          wanted_positions: string[]
          wanted_sizes: string[]
        }
        Returns: {
          is_sample: boolean
          make: string
          model: string
          total: number
          year_from: number
          year_to: number
        }[]
      }
    }
    Enums: {
      product_availability: "in_stock" | "partial" | "out_of_stock"
      product_image_kind: "gallery" | "description"
      product_source: "x7_import" | "manual" | "seed_dummy"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      product_availability: ["in_stock", "partial", "out_of_stock"],
      product_image_kind: ["gallery", "description"],
      product_source: ["x7_import", "manual", "seed_dummy"],
    },
  },
} as const
