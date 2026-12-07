---
title: 해시 Hashing (체인법 chained hash, 오픈 주소법 open addressing)
date: 2024-07-01 08:29:09 +0900
categories:
  - CS
subcategory: 자료구조
tags:
  - 자료구조
  - 해시
---
## **해시란?**

> 데이터를 저장할 인덱스를 간단한 연산을 통해 구하여 데이터의 추가, 검색, 삭제 등이 효율적으로 이루어질 수 있도록 하는 자료구조이다.

 <br>
예를 들어, **\[1, 14, 5, 23, 25\]** 와 같은 데이터와 크기가 7인 해시테이블이 있을 때 다음과 같이 표현할 수 있다.<br>
이 때, 해시값은 키를 해시테이블의 크기(7)로 나눈 나머지이다.

<table style="min-width: 360px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><td style="background-color: rgb(238, 238, 238); text-align: center;"><p>키</p></td><td style="text-align: center;"><p>1</p></td><td style="text-align: center;"><p>14</p></td><td style="text-align: center;"><p>5</p></td><td style="text-align: center;"><p>23</p></td><td style="text-align: center;"><p>25</p></td></tr><tr><td style="background-color: rgb(238, 238, 238); text-align: center;"><p>해시값</p></td><td style="text-align: center;"><p>1</p></td><td style="text-align: center;"><p>0</p></td><td style="text-align: center;"><p>5</p></td><td style="text-align: center;"><p>2</p></td><td style="text-align: center;"><p>4</p></td></tr></tbody></table>

이런 식으로 key mod 7을 연산하여 해시값을 구할 수 있고, 이렇게 도출된 해시값을 인덱스로 활용하여 해시테이블에 저장할 수 있다. (인덱스는 왼쪽에서부터 순서대로 0, 1, 2, 3, 4, 5, 6)

<table style="min-width: 420px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><td style="text-align: center;"><p>14</p></td><td style="text-align: center;"><p>1</p></td><td style="text-align: center;"><p>23</p></td><td style="text-align: center;"><p>&nbsp;</p></td><td style="text-align: center;"><p>25</p></td><td style="text-align: center;"><p>5</p></td><td style="text-align: center;"><p>&nbsp;</p></td></tr></tbody></table>

<br>

### **해시 충돌(collision)에 대하여**

그러나 특정 키들에 대한 해시 값이 겹치는 상황이 생길 수 있다.<br>
위의 예시에서 8이라는 키 값을 추가한다고 한다면, 8의 해시값은 1로, 이미 해당 인덱스에 데이터가 이미 존재하는 것을 확인할 수 있다.<br>
이러한 상황을 **충돌(collision)**이라고 한다.<br>
 <br>
이러한 충돌 문제를 해결하기 위해 해시 테이블에서는 다음의 2가지 방법이 있다.

*   **체인법** (chaining)
*   **오픈 주소법** (open addressing)

<br>

* * *

## **해시 충돌 해결을 위한 방법1: <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">체인법</mark>(chaining)**

체인법에서는 **연결 리스트**를 활용한다.<br>
해시 테이블에서 데이터가 겹치는 부분을 연결 리스트를 사용하여 표현하게 된다.<br>
 <br>
예를 들어, 크기가 7인 해시테이블에 **\[1, 14, 5, 23, 25, 8\]** 이라는 데이터가 순서대로 주어졌다고 하자.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-d30f66ed-def8-4d64-9493-d6fb13acbda6.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 상황에서는 1과 8의 해시 값이 1로 동일하다.<br>
따라서, 8이라는 데이터가 들어올 시점에 이미 인덱스 1에는 1이라는 데이터가 존재하고 있었기 때문에 충돌이 일어난다.<br>
이러한 상황을 해결하기 위해 8과 1을 연결리스트로 표현하여 같은 인덱스에 여러 데이터가 존재할 수 있도록 한다.<br>
이 때 나중에 들어온 데이터가 이미 존재하고 있던 데이터를 가리킬 수 있도록 한다.<br>
 

### **체인법의 구현(파이썬)**

```
from __future__ import annotations
from typing import Any, Type
import hashlib
```

먼저, 위와 같은 라이브러리를 먼저 import 한다.<br>
여기서 annotations는 Node 클래스 내부에서 Node 자료형을 사용할 수 있도록하는 역할을 한다<br>
 

#### **1\. Node 클래스 구현**

```
# 해시를 구성하는 노드
class Node:

    def __init__(self, key: Any, value: Any, next: Node) -> None:
        """초기화"""
        self.key = key
        self.value = value
        self.next = next
```

연결 리스트 구현을 위해 위와 같이 **Node 클래스**를 정의한다.<br>
key에는 키 값이, value에는 데이터 정보 값이, next에는 다음 Node 값이 담겨있다.<br>
 

#### **2\. 해시 클래스 구현**

```
class ChainedHash:
    """체인법으로 해시 클래스 구현"""

    def __init__(self, capacity: int) -> None:
        """초기화"""
        self.capacity = capacity
        self.table = [None] * self.capacity
    
    def hash_value(self, key: Any) -> int:
        """해시 값을 구함"""
        if isinstance(key, int):
            return key % self.capacity
        return(int(hashlib.sha256(str(key).encode()).hexadigest(), 16) % self.capacity)
```

이제 해시 클래스를 구현할 차례이다.<br>
먼저 해시테이블의 크기인 capacity를 사용하여 해시테이블(table)을 초기화한다.<br>
이 때 테이블 값은 None으로 초기화된다. (데이터가 담기지 않은 상태)<br>
이 후, hash\_value 함수를 정의하여 제공된 key값에 대한 해시 값을 구하는 함수를 만든다.<br>
 

#### **3\. 검색(search) 함수**

```
    def search(self, key: Any) -> Any:
        """키가 key인 원소를 검색하여 값을 반환"""
        hash = self.hash_value(key)
        p = self.table[hash]

        while p is not None:
            if p.key == key:
                return p.value
            p = p.next

        return None
```

이어서 클래스 내부에 해시 테이블에서 key값을 검색하는 함수를 만든다.<br>
마찬가지로 key값에 대한 해시 값을 계산하고, 테이블에서 해당 해시 값의 인덱스로 이동하여 key값과 일치하는 값이 있는지 찾는다.<br>
값이 있으면 데이터를 반환하고, 존재하지 않으면 None을 반환한다.<br>
 

#### **4\. 추가(add) 함수**

```
    def add(self, key: Any, value: Any) -> bool:
        """키가 key이고 값이 value인 원소를 추가"""
        hash = self.hash_value(key)
        p = self.table[hash]

        while p is not None:
            if p.key == key:
                return False
            p = p.next

        temp = Node(key, value, self.table[hash])
        self.table[hash] = temp
        return True
```

그리고, 새로운 데이터를 삽입하는 함수도 만든다.<br>
여기서도 주어진 key 값에 대한 해시 값을 계산하고, 테이블에서 해당 해시 값의 인덱스로 이동한다.<br>
이후 해당 인덱스를 순환하면서 만약 주어진 key값과 일치하는 값이 이미 있으면 삽입에 실패하고, 그렇지 않으면 데이터를 삽입할 수 있도록 한다.<br>
이 때, temp에 삽입할 데이터를 담은 Node를 만들고, temp가 해시 테이블의 인덱스에 가장 먼저 존재하고 있었던 Node를 가리킬 수 있도록 한다. (연결 리스트로 연결하는 과정)<br>
그리고 temp를 해시 테이블의 인덱스에 가장 먼저 위치할 수 있도록 한다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-a00b192a-6a5a-4eed-bb22-2ea1a8f87cc0.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-e9dc82c8-4f6b-4c0d-9d19-d7b29ed5c71d.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-0d6ad703-cf3e-4482-a622-ded6917cf656.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **5\. 삭제(remove) 함수**

```
    def remove(self, key: Any) -> bool:
        """키가 key인 원소를 삭제"""
        hash = self.hash_value(key)
        p = self.table[hash]
        pp = None

        while p is not None:
            if p.key == key:
                if pp is None:
                    self.table[hash] = p.next
                else:
                    pp.next = p.next
                return True
            pp = p
            p = p.next
        return False
```

다음으로는 주어진 키 값 데이터를 삭제하는 함수이다.<br>
마찬가지로 key의 해시값을 계산하여 테이블에서 해시 값 인덱스로 이동하여 순환하면서 일치하는 key값을 찾는다.<br>
만약 일치하는 데이터가 있다면 해당 데이터를 삭제한다.<br>
삭제 과정에서 삭제 노드의 이전 노드(pp)와 삭제 노드의 이후 노드([p.next](http://p.next))를 잇는 과정을 거치면 데이터가 손실되지 않는다.<br>
만약 삭제 노드의 이전 노드가 존재하지 않으면 삭제 노드의 다음 노드를 바로 해시 테이블의 인덱스에 위치시킨다.<br>
 

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-5f1ec6b6-16f8-4d07-b450-a32e112a4153.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

예를 들어, 위 그림에서 인덱스 1의 8을 삭제하고자 한다면 아래와 같이 8의 이전 노드인 15와 8의 다음 노드인 1을 잇는 방식이다.<br>

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-6fe189a3-55e9-4038-8585-943b9e48a22b.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **6\. 출력(dump) 함수**

```
    def dump(self) -> None:
        """해시 테이블을 덤프"""
        for i in range(self.capacity):
            p = self.table[i]
            print(i, end=' ')
            while p is not None:
                print(f' -> {p.key} ({p.value})', end=' ')
                p = p.next
            print()
```

해시 테이블의 구조를 출력하는 함수이다.<br>

* * *

## **해시 충돌 해결을 위한 방법2: <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">오픈주소법</mark>(open addressing)**

오픈 주소법에서는 연결리스트를 사용하지 않는다는 점이 차이점이다.<br>
오픈 주소법은 충돌이 발생했을 때 재해시를 수행하여 빈 버킷을 찾아 그 곳에 데이터를 저장하는 방식이다.<br>
 

### **오픈 주소법에서의 원소 추가**

오픈 주소법의 종류에는 다음과 같은 3가지가 있다.

*   **Linear Probing**
*   **Quadratic Probing**
*   **Double Probing**

<br>

#### **1) Linear Probing**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-9c2e62a7-dae2-4885-8c7c-9fe231e4e058.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

예를 들어, 위와 같이 8을 삽입하려고 할 때 기존의 해시법에 따르면, 인덱스 1에 이미 데이터가 존재하고 있기 때문에 충돌이 발생한다. 따라서 빈 버킷이 나올 때까지 그 다음 인덱스를 탐색하는 방식이다.<br>

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-7a9daa29-5694-4d6a-8215-50344c792f0d.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-a272ffae-a014-4e23-bfc6-9a281b321fd6.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 상황에서 3번 버킷이 비어있으므로 8은 3번 버킷에 저장된다!<br>

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-a9f61edb-3ecd-495a-a9ee-a65195584270.png" alt="image.png" style="width: 405px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

위와 같은 수식이 완성된다.<br>
i는 반복 횟수(0, 1, 2, ...), k는 키, n은 버킷의 크기이다.<br>
 

#### **2) Quadratic Probing**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-b8fcecb0-d9b8-4836-94bc-96cccd54b1de.png" alt="image.png" style="width: 455px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

수식은 위와 같다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-bb743ee2-5e69-4335-8959-425c89ebbf57.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이러한 상황에서 충돌이 일어나므로 위 수식을 통해 계산을 한다.<br>
그리고, 빈 버킷이 나타날 때까지 i를 1씩 늘려가며 수식을 계산하고, 빈 버킷이 나타나면 데이터를 저장한다.<br>

#### **3) Double Probing**

해시 함수 2개를 쓰는 방식이다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-1fdd443c-cd4a-418c-8192-1c977f4c2689.png" alt="image.png" style="width: 447px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

위와 같은 수식을 이용하여 마찬가지로 빈 버킷이 나올 때까지 찾는다.<br>
 <br>

### **오픈 주소법에서의 원소 삭제**

오픈 주소법에서는 원소를 삭제할 때 단순 삭제만 해서는 안 된다.<br>
단순 삭제를 할 시에 나중에 원소 검색을 할 때, 원소가 존재하는데도 존재하지 않는다고 판단하는 오류가 발생할 수 있기 때문이다.<br>
따라서 각 버킷에 다음과 같은 속성을 부여해야 한다.

*   데이터가 저장되어 있음(숫자)
*   비어 있음(-)
*   삭제 완료(\*)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-806495c5-b7f4-4c68-b1eb-e2e65609a56a.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 처럼 인덱스 1에 있었던 데이터가 삭제되었을 때, 단순히 비우고 끝내는 것이 아니라, 삭제가 완료되었다는 표시를 남겨주어야 한다.<br>
 

### **오픈 주소법에서의 원소 검색**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-fab568e6-d3ea-482d-8927-255e0c811091.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이와 같은 상황에서 특정 원소를 찾을 때, 원하는 원소를 찾을 때까지 재해시를 반복하다가 모든 원소를 전부 순환하였거나, 비어있음(-)을 발견하면 원소가 존재하지 않는다고 판단하고, 재해시를 멈추게 된다.<br>
여기서 주의할 점은 '삭제되었음'(\*)을 만나도 재해시를 멈추지 않고 반복한다는 점이다.<br>
 

### **오픈 주소법의 구현(파이썬)**

```
from __future__ import annotations
from typing import Any, Type
from enum import Enum
import hashlib
```

마찬가지로 위와 같이 import를 한다.<br>
 

#### **1\. 버킷의 속성(status) 클래스를 구현**

```
class Status(Enum):
    OCCUPIED = 0    # 데이터를 저장
    EMPTY = 1       # 비어 있음
    DELETED = 2     # 삭제 완료
```

<br>

#### **2\. 각 해시 테이블을 구성하는 버킷 클래스를 구현**

```
class Bucket:
    """해시를 구성하는 버킷"""

    def __init__(self, key: Any = None, value: Any = None, stat: Status = Status.EMPTY) -> None:
        """초기화"""
        self.key = key
        self.value = value
        self.stat = stat

    def set(self, key: Any, value: Any, stat: Status) -> None:
        """모든 필드에 값을 설정"""
        self.key = key      # 키
        self.value = value  # 값
        self.stat = stat    # 속성

    def set_status(self, stat: Status) -> None:
        """속성을 설정"""
        self.stat = stat
```

키(key), 데이터(value), 상태(status)를 초기화 해둔다.<br>
이후 필드에 값을 설정하는 set 메서드를 만들고, 상태를 결정하는 set\_status도 만든다.<br>
 

#### **3\. OpenHash 클래스 구현**

```
class OpenHash:
    """오픈 주소법으로 구현하는 해시 클래스"""

    def __init__(self, capacity: int) -> None:
        """초기화"""
        self.capacity = capacity                    # 해시 테이블의 크기를 지정
        self.table = [Bucket()] * self.capacity     # 해시 테이블

    def hash_value(self, key: Any) -> int:
        """해시 값을 구함"""
        if isinstance(key, int):
            return key % self.capacity
        return(int(hashlib.md5(str(key).encode()).hexdigest(), 16) % self.capacity)
    
    def rehash_value(self, key: Any) -> int:
        """재해시값을 구함"""
        return(self.hash_value(key) + 1) % self.capacity
```

<br>

#### **3\. 키를 검색하는 메서드 구현**

```
    def search_node(self, key: Any) -> Any:
        """키가 key인 버킷을 검색"""
        hash = self.hash_value(key)        # 검색하는 키의 해시값
        p = self.table[hash]                # 버킷을 주목

        for i in range(self.capacity):
            if p.stat == Status.EMPTY:
                break
            elif p.stat == Status.OCCUPIED and p.key == key:
                return p
            hash = self.rehash_value(hash)  # 재해시
            p = self.table[hash]
        return None
    
    def search(self, key: Any) -> Any:
        """키가 key인 원소를 검색하여 값을 반환"""
        p = self.search_node(key)
        if p is not None:
            return p.value      # 검색 성공
        else:
            return None         # 검색 실패
```

<br>

#### **4\. 추가 함수**

```
    def add(self, key: Any, value: Any) -> bool:
        """키가 key이고 값이 value인 원소를 추가"""
        if self.search(key) is not None:
            return False                # 이미 등록된 키
        
        hash = self.hash_value(key)     # 추가하는 키의 해시값
        p = self.table[hash]            # 버킷을 주목
        for i in range(self.capacity):
            if p.stat == Status.EMPTY or p.stat == Status.DELETED:
                self.table[hash] = Bucket(key, value, Status.OCCUPIED)
                return True
            hash = self.rehash_value(hash)  # 재해시
            p = self.table[hash]
        return False                        # 해시 테이블이 가득 참
```

<br>

#### **5\. 삭제 함수**

```
    def remove(self, key: Any) -> int:
        """키가 key인 원소를 삭제"""
        p = self.search_node(key)           # 버킷을 주목
        if p is None:
            return False                    # 이 키는 등록되어 있지 않음
        p.set_status(Status.DELETED)
        return True
```

<br>

#### **6\. 출력함수**

```
    def dump(self) -> None:
        """해시 테이블을 덤프"""
        for i in range(self.capacity):
            print(f'{i:2} ', end='')
            if self.table[i].stat == Status.OCCUPIED:
                print(f'{self.table[i].key} ({self.table[i].value})')
            elif self.table[i].stat == Status.EMPTY:
                print('-- 미등록 --')
            elif self.table[i].stat == Status.DELETED:
                print('-- 삭제 완료 --')
```

<br>

* * *

**참고 문헌 & 코드 출처**<br>
<span style="color: rgb(0, 109, 215);"><em>Do it! 자료구조와 함께 배우는 알고리즘 입문</em></span>