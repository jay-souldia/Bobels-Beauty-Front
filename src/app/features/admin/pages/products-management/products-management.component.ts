import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageModule } from 'primeng/message';

import { ProductService } from '../../../../core/services/product.service';
import { ProductCategoryService } from '../../../../core/services/product-category.service';
import { Product, CreateProductDto, UpdateProductDto } from '../../../../core/models/product.model';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-products-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    TextareaModule, InputNumberModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent
  ],
  providers: [MessageService],
  templateUrl: './products-management.component.html',
  styleUrl: './products-management.component.scss'
})
export class ProductsManagementComponent implements OnInit {
  readonly router         = inject(Router);
  private productService  = inject(ProductService);
  private categoryService = inject(ProductCategoryService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  showForm         = signal(false);
  isEditMode       = signal(false);
  editingProductId = signal<string | null>(null);

  productForm: FormGroup;

  statusOptions = [
    { label: 'Actif',   value: true  },
    { label: 'Inactif', value: false }
  ];

  productsResource = rxResource({
    stream: () => this.productService.getAllAdmin()
  });

  categoriesResource = rxResource({
    stream: () => this.categoryService.getActive()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouveau Produit' };

  tableColumns: TableColumn<Product>[] = [
    {
      label: 'Nom', key: 'name', sortable: true, minWidth: '14rem',
      valueGetter: (row) => row.sku ? `${row.name} (SKU: ${row.sku})` : row.name
    },
    {
      label: 'Catégorie', key: 'productCategoryId', minWidth: '12rem',
      valueGetter: (row) => this.getCategoryName(row.productCategoryId)
    },
    { label: 'Prix',  key: 'price',         type: 'currency', sortable: true, minWidth: '9rem' },
    { label: 'Stock', key: 'stockQuantity',  type: 'number',   sortable: true, minWidth: '8rem' },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Actif'   : 'Inactif',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<Product>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editProduct(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer le produit "${row.name}" ?`,
      handler: (row) => this.deleteProduct(row)
    }
  ];

  constructor() {
    this.productForm = this.fb.group({
      name:              ['', [Validators.required, Validators.maxLength(200)]],
      description:       [''],
      usageInstructions: ['', Validators.maxLength(4000)],
      composition:       ['', Validators.maxLength(4000)],
      usagePrecautions:  ['', Validators.maxLength(4000)],
      productCategoryId: ['', Validators.required],
      price:             [0,  [Validators.required, Validators.min(0)]],
      stockQuantity:     [0,  [Validators.required, Validators.min(0)]],
      sku:               ['', Validators.maxLength(50)],
      isActive:          [true]
    });
  }

  ngOnInit(): void {}

  reload(): void { this.productsResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingProductId.set(null);
    this.productForm.reset({ isActive: true, price: 0, stockQuantity: 0 });
    this.showForm.set(true);
  }

  editProduct(product: Product): void {
    this.isEditMode.set(true);
    this.editingProductId.set(product.id);
    this.productForm.patchValue({
      name: product.name, description: product.description,
      usageInstructions: product.usageInstructions,
      composition: product.composition,
      usagePrecautions: product.usagePrecautions,
      productCategoryId: product.productCategoryId,
      price: product.price, stockQuantity: product.stockQuantity,
      sku: product.sku, isActive: product.isActive
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.productForm.reset();
    this.isEditMode.set(false);
    this.editingProductId.set(null);
  }

  deleteProduct(product: Product): void {
    this.productService.delete(product.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Produit supprimé', detail: `"${product.name}" supprimé avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de supprimer "${product.name}".`, life: 5000 });
      }
    });
  }

  onDeleteSelected(products: Product[]): void {
    forkJoin(products.map(p => this.productService.delete(p.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${products.length} produits supprimés.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveProduct(): void {
    if (this.productForm.invalid) { this.productForm.markAllAsTouched(); return; }

    const f = this.productForm.value;

    if (this.isEditMode() && this.editingProductId()) {
      const dto: UpdateProductDto = {
        name: f.name, description: f.description,
        usageInstructions: f.usageInstructions,
        composition: f.composition,
        usagePrecautions: f.usagePrecautions,
        productCategoryId: f.productCategoryId,
        price: f.price, stockQuantity: f.stockQuantity,
        sku: f.sku, isActive: f.isActive
      };
      this.productService.update(this.editingProductId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Produit mis à jour', detail: `"${f.name}" mis à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${f.name}".`, life: 5000 }); }
      });
    } else {
      const dto: CreateProductDto = {
        name: f.name, description: f.description,
        usageInstructions: f.usageInstructions,
        composition: f.composition,
        usagePrecautions: f.usagePrecautions,
        productCategoryId: f.productCategoryId,
        price: f.price, stockQuantity: f.stockQuantity, sku: f.sku
      };
      this.productService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Produit créé', detail: `"${f.name}" créé avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de créer "${f.name}".`, life: 5000 }); }
      });
    }
  }

  getCategoryName(categoryId: string): string {
    const cats = this.categoriesResource.value() || [];
    return cats.find(c => c.id === categoryId)?.name || 'N/A';
  }
}
