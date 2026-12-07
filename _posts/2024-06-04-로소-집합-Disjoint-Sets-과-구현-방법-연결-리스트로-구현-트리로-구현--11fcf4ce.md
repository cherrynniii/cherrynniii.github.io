---
title: 서로소 집합(Disjoint Sets)과 구현 방법(연결 리스트로 구현, 트리로 구현)
date: 2024-06-04 20:15:48 +0900
categories:
  - CS
subcategory: 자료구조
tags:
  - 자료구조
  - 서로소 집합
---
## **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">서로소 집합</mark>(Disjoint Sets)이란?**

두 집합 A, B의 요소가 중복되지 않아 교집합이 공집합인 경우를 의미한다.<br>
예를 들어, `A = {1, 2, 3},` `B = {4, 5, 6}` 일 때 A와 B는 서로소 집합이다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-378292b2-2289-4d07-91b2-fbe41268596f.png" alt="image.png" style="width: 455px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

### **Collection of disjoint sets**

A, B, C, D가 서로소 집합일 때<br>
`{A, B, C, D}`는 <span style="color: rgb(0, 109, 215);"><strong>서로소 집합의 모음(collection of disjoint sets)</strong></span>이다.<br>
 <br>
예를 들어 `A = {1, 2}`, `B = {3, 4}`, `C = {5, 6}`, `D = {7, 8, 9}` 일 때,<br>
{% raw %}`{A, B, C, D} = {{1, 2}, {3, 4}, {5, 6}, {7, 8, 9}}` 이다.<br>{% endraw %}
 <br>
그리고 이러한 서로소 집합의 모음에서, 각각의 서로소 집합을 대표하는 <span style="color: rgb(0, 109, 215);"><strong>대표 멤버(representative member)</strong></span>가 존재한다.<br>
{% raw %}예를 들어, 위의 상황 `{A, B, C, D} = {{1, 2}, {3, 4}, {5, 6}, {7, 8, 9}}`에서<br>{% endraw %}
{% raw %}{A, B, C, D} = {{<span style="color: rgb(238, 35, 35);"><strong>1</strong></span>, 2}, {3, <span style="color: rgb(238, 35, 35);"><strong>4</strong></span>}, {<span style="color: rgb(238, 35, 35);"><strong>5</strong></span>, 6}, {7, 8, <span style="color: rgb(238, 35, 35);"><strong>9</strong></span>}} 이런 식으로 각 집합에 대한 대표 멤버를 설정할 수 있다.<br>{% endraw %}
 

### **서로소 집합의 응용**

*   **최소 신장 트리(MST)**: 그래프의 모든 멤버 연결 시 최소 비용 →효율적 path를 찾기
*   네트워크에서 연결된 요소 묶음 찾기
*   요소의 공통 조상 찾기

<br>

* * *

## **서로소 집합의 구현**

구현 방법은 크게 2가지이다.

*   연결 리스트로 구현
*   forest(트리)로 구현

<br>

### **1\. 연결 리스트로 구현**

각각의 집합들이 각각의 연결 리스트로 표현된다.<br>
각각의 연결 리스트(집합)은 head와 tail을 갖는다.

*   **head**: 연결 리스트의 첫번째 요소를 가리킴 → 집합의 대표 멤버가 됨
*   **tail**: 연결 리스트의 마지막 요소를 가리킴

각각의 연결 리스트 내부는 다음과 같은 구조이다.

*   집합의 요소들
*   요소의 다음 요소를 가리키는 포인터
*   집합의 요소들이 그 집합 자체 객체를 다시 가리키도록

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-43801c6c-13fa-47c7-8a01-fd0bbae0f95c.png" alt="image.png" style="width: 457px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **ⓛ 연결 리스트로 구현 -** `Make-Set(x)`

x를 멤버로 하는 새로운 집합을 연결 리스트로 만든다.<br>
Make-Set(7)을 하게 되면 {7}이 만들어진다.<br>
시간복잡도: O(1)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-4296680e-6531-427a-b0ed-e718787160c3.png" alt="image.png" style="width: 423px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **② 연결 리스트로 구현 -** `Find-Set(x)`

예를들어 {<span style="color: rgb(238, 35, 35);">A</span>, B, C} 에서 B를 지닌 집합을 찾는다고 하였을 때, 대표 멤버인 A를 반환하게 된다.<br>
Find-Set(B)<br>
아래 그림과 같은 과정을 거쳐 A를 반환한다.<br>
시간 복잡도는 O(1) 이다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-4a2a7a36-f401-45b2-a523-b0cfb93d720d.png" alt="image.png" style="width: 541px; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-401bb745-642b-4860-945e-576da65edf8e.png" alt="image.png" style="width: 619px; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-af762dbc-61a6-4eff-b5c6-15895ea0fb92.png" alt="image.png" style="width: 599px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

A를 반환한다.<br>
<br>

#### **③ 연결 리스트로 구현 -** `Union(x, y)`

기존의 집합 x와 y를 합집합 하여 나온 결과를 새로운 집합으로 만들어내는 과정이다.<br>
`Union(x, y)`와 같이 표현된다.<br>
이 때, y가 x의 뒤에 연결되어 하나의 집합이 된다.<br>
따라서 시간 복잡도는 y의 요소 개수가 된다. → O(y의 요소 개수)<br>
즉, y의 연결 리스트가 길 수록 시간 복잡도가 올라간다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-50eb61a8-c8c8-4c2d-ae1a-51d4656ea7f8.png" alt="image.png" style="width: 487px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 처럼 집합 x, y가 있을 때,

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-47a40831-af1f-4c29-84c7-e152270f25ea.png" alt="image.png" style="width: 601px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 처럼 집합이 연결된다.<br>
 

#### **④ 연결 리스트로 구현 - ③의 방법을 개선(x와 y 중 짧은 리스트를 뒤에 잇기: Weighted Union Heuristic)**

이 때에는 집합 구조체에 리스트 길이에 대한 추가 정보가 필요하게 된다.<br>
시간 복잡도는 x와 y 중 더 짧은 집합의 요소 개수가 된다.

*   x와 y의 길이를 비교
*   x와 y 중 더 짧은 것을 뒤에 붙인다.
*   방법은 ③과 동일

<br>

### **2\. Forest(트리)로 구현**

*   이 때는 각각의 트리가 각각의 집합이 된다.
*   트리의 각 노드는 집합의 각 멤버가 된다.
*   각 멤버는 부모 노드를 가리킨다.
*   각 트리는 독립적이다.
*   트리의 root는 집합의 대표 멤버를 가리킨다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-773a4264-ca82-40a8-9f5f-e157b73d9cce.png" alt="image.png" style="width: 369px; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-4df60a91-52d6-43b3-8414-dcc0116645d9.png" alt="image.png" style="width: 369px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **ⓛ 트리로 구현 - Make-Set(x)**

시간 복잡도: O(1)<br>
Make-Set(A)는 아래와 같다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-7018085d-85ad-466d-830e-76a6627ea270.png" alt="image.png" style="width: 185px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **② 트리로 구현 - Find-Set(x)**

마찬가지로, 멤버 x를 지닌 집합을 찾아 그 집합의 대표 멤버를 반환한다.<br>
시간 복잡도는 트리의 높이 O(h)이다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-beeb4743-2668-4899-8f9b-7a17f131b22b.png" alt="image.png" style="width: 357px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이러한 상황에서 Find-Set(C) = A, Find-Set(G) = D이다.

#### **③ 트리로 구현 - ②의 방법을 개선 Path compression**

시간 복잡도를 O(h)에서 O(1)로 줄인다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-e6e6a5f8-66a7-4f4c-9d50-b849607086bc.png" alt="image.png" style="width: 147px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

기존의 트리 구조가 위와 같았다면, 이 구조를 아래와 같이 바꾼다.

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-3c8b1784-3d32-442a-968f-1ffc4a5d8cc2.png" alt="image.png" style="width: 323px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<br>

#### **④ 트리로 구현 - Union(x, y)**

시간복잡도: O(1)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-238388eb-3c3f-41d1-98f9-0bc48580d7cf.png" alt="image.png" style="width: 391px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 두 집합을 합치고 싶다고 할 때,<br>

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-aba47988-3da3-4733-9d0c-13789b9cfcfa.png" alt="image.png" style="width: 349px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

이 처럼 한 대표 노드가 다른 집합의 대표 노드를 가리키도록 수정하면 된다.

#### **⑤ 연결 리스트로 구현 - ④의 방법을 개선(높이가 더 낮은 트리를 아래에 잇기: Heuristic)**

각 트리에 rank를 반영한다.<br>
이 때, rank는 트리의 높이를 의미한다.<br>
합집합 하려는 두 집합 x, y의 rank 값을 서로 비교한 후, 더 작은 rank를 지닌 집합을 아래에 잇는다.<br>
이 때, 합집합된 새로운 집합의 rank 값은 rank 값이 더 큰 집합의 rank와 동일하게 유지된다.<br>
만약 두 집합의 rank 값이 같을 경우, 합집합된 새로운 집합의 rank 값에 1을 더한다.