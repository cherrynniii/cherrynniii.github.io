---
title: 레드-블랙 트리 삽입 연산 insertFixUp C언어로 구현
date: 2024-05-28 20:01:28 +0900
categories:
  - CS
subcategory: 자료구조
tags:
  - 자료구조
  - 트리
---
> <span style="color: rgb(36, 62, 53);">레드 블랙 트리에 노드를 삽입할 때는 규칙을 회복하기 위한 코드가 따로 필요하다.</span>

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-a31af858-92f8-4cb8-a894-f52d88a3443a.png" alt="image.png" style="width: 875px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>
[레드 블랙 트리 삽입 연산](https://cherrynniii.github.io/posts/%EB%A0%88%EB%93%9C-%EB%B8%94%EB%9E%99-%ED%8A%B8%EB%A6%AC-%EC%82%BD%EC%9E%85-%EC%97%B0%EC%82%B0-607c0460/]\(https://cherrynniii.github.io/posts/%EB%A0%88%EB%93%9C-%EB%B8%94%EB%9E%99-%ED%8A%B8%EB%A6%AC-%EC%82%BD%EC%9E%85-%EC%97%B0%EC%82%B0-607c0460/)<br>

```
// 삽입하는 노드를 z
// z의 부모 노드를 p
// p의 sibling을 y

void insertionFixup(rbTree *t, node *z)
{
    // p가 붉은 노드
    while (z->parent->color == RED)
    {
        // p가 왼쪽 자식 노드인 경우
        if (z->parent == z->parent->parent->left)
        {
            // p의 sibling y 선언
            node *y = z->parent->parent->right;

            // y가 붉은 노드인 경우
            if (y->color == RED)
            {
                // p를 검은 노드로 변환
                z->parent->color = BLACK;
                // y를 검은 노드로 변환
                y->color = BLACK;
                // p의 부모 노드를 붉은 노드로 변환
                z->parent->parent->color = RED;
                // z를 p의 부모 노드로 변경 -> p의 부모 노드를 새로운 노드로 하여 함수 반복
                z = z->parent->parent;
            }
            
            // y가 검은 노드인 경우
            else
            {
                // z가 부모 노드의 오른쪽 자식인 경우 이를 실행
                if (z == z->parent->right)
                {
                    // z에 p 저장
                    z = z->parent;
                    // 레프트 로테이션 실행
                    left_rotation(t, z);
                }
                
                // z의 부모 노드를 검은 노드로 변환
                z->parent->color = BLACK;
                // z의 조부모 노드를 붉은 노드로 변환
                z->parent->parent->color = RED;
                // 라이트 로테이션 실행
                right_rotation(t, z->parent->parent);
            }
        }
        
        // z의 부모 노드가 오른쪽 자식 노드인 경우
        else
        {
            // z의 왼쪽 삼촌 노드 y 선언
            node *y = z->parent->parent->left;

            if (y->color == RED)
            {
                // z의 부모 노드를 검은 노드로 변환
                z->parent->color = BLACK;
                // z의 삼촌 노드 y를 검은 노드로 변환
                y->color = BLACK;
                // z의 조부모 노드를 붉은 노드로 변환
                z->parent->parent->color = RED;
                // z를 z의 조부모 노드로 변경
                z = z->parent->parent;
            }
            else
            {
                // z가 부모 노드의 왼쪽 자식 노드인 경우
                if (z == z->parent->left)
                {
                    // z에 z의 부모 노드 저장
                    z = z->parent;
                    // 라이트 로테이션
                    right_rotation(t, z);
                }
                // z의 부모 노드를 검은 노드로 변환
                z->parent->color = BLACK;
                // z의 조부모 노드를 붉으 노드로 변환
                z->parent->parent->color = RED;
                // 레프트 로테이션 실행
                left_rotation(t, z->parent->parent);
            }
        }
    }
    // 트리의 루트 노드롤 검은 노드로 변환
    t->root->color = BLACK;
}
```