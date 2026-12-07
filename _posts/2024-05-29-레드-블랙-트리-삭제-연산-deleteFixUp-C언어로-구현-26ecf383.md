---
title: 레드-블랙 트리 삭제 연산 deleteFixUp C언어로 구현
date: 2024-05-29 20:05:33 +0900
categories:
  - CS
subcategory: 자료구조
tags:
  - 자료구조
  - 트리
---
[레드 블랙 트리 삭제 연산](https://cherrynniii.github.io/posts/%EB%A0%88%EB%93%9C-%EB%B8%94%EB%9E%99-%ED%8A%B8%EB%A6%AC-%EC%82%AD%EC%A0%9C-%EC%97%B0%EC%82%B0-abd72652/)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-7393e150-a615-463d-acce-4d02ef336684.png" alt="image.png" style="width: 467px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

```
// 삭제된 노드의 자식 노드인 x
void deleteFixup(rbTree *t, node *x){
    node *w;
    while ((x != t -> root) && (x -> color == BLACK))
    {
    	// x가 왼쪽 자식 노드일 때
        if (x == x -> parent -> left)
        {	
        	// 삭제된 노드의 sibling을 w로 선언
            w = x -> parent -> right;
            // w가 RED이면
            if (w -> color == RED)
            {
                w -> color = BLACK;
                x -> parent -> color = RED;
                left_rotation(t, x -> parent);
                w = x -> parent -> right;
            }
            
            // w가 BLACK이고, w의 왼쪽 자식과 오른쪽 자식이 모두 BLACK
            if (w -> left -> color == BLACK && w -> right -> color == BLACK)
            {
            	// recoloring
                w -> color = RED;
                x = x -> parent;
            }
            
            // w가 BLACK이고, w의 한쪽 자식이 RED일 때
            else
            {
            	// w의 왼쪽 자식이 RED일 때 실행
                if (w -> right -> color == BLACK)
                {	
                	// recoloring & rotation
                    w -> left -> color = BLACK;
                    w -> color = RED;
                    right_rotation(t, w);
                    w = x -> parent -> right;
                }
                
                w -> color = x -> parent -> color;
                x -> parent -> color = BLACK;
                w -> right -> color = BLACK;
                left_rotation(t, x -> parent);
                x = t->root;
            }
        }
        
        // x가 오른쪽 자식 노드일 때
        else
        {
            w = x -> parent -> left;
            if (w -> color == RED)
            {
                w -> color = BLACK;
                x -> parent->color = RED;
                right_rotation(t, x -> parent);
                w = x -> parent->left;
            }
            if (w -> right -> color == BLACK && w -> left -> color == BLACK)
            {
                w -> color = RED;
                x = x -> parent;
            }
            else
            {
                if (w -> left -> color == BLACK)
                {
                    w -> right -> color = BLACK;
                    w -> color = RED;
                    left_rotation(t, w);
                    w = x -> parent -> left;
                }
                w -> color = x -> parent -> color;
                x -> parent -> color = BLACK;
                w -> left -> color = BLACK;
                right_rotation(t, x -> parent);
                x = t -> root;
            }
        }
    }
    x -> color = BLACK;
}
```