---
title: "운영체제 Introduction 2: 운영체제의 연산, 자원 관리, 보안, 환경, 분산 컴퓨팅"
date: 2025-04-02 11:54:29 +0900
categories:
  - CS
subcategory: 운영체제
tags:
  - 운영체제
---
## **운영체제의 연산**

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Multiprogramming</mark>(Batch System)**

> CPU가 놀지 않도록 다른 작업을 실행하는 기법 (<span style="color: rgb(248, 144, 9);"><strong>CPU Utilization 초점</strong></span>)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-860aaefc-a3ae-42da-8dbb-bedce47e3d11.png" alt="image.png" style="width: 411px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

*   CPU가 한 번에 하나의 작업만 실행하는 <span style="color: rgb(238, 35, 35);"><u>Uniprogramming(단일 프로그래밍) 방식은 비효율적</u></span>
*   CPU가 항상 무언가 실행하도록 작업을 구성한다.
*   즉, 작업이 I/O 대기 상태에 들어가면 운영 체제는 다른 작업으로 전환하여 실행한다.

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Multitasking</mark>(Time-sharing)**

> 여러 작업을 동시에 수행하는 것처럼 보이게 하는 기법 (사용자 경험 초점)

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-1c3d1c66-e044-469d-95b7-47142af2d2c9.png" alt="image.png" style="width: 239px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

*   Multitasking은 <u>multiprogramming의 논리적 확장</u>
*   CPU가 작업을 빠르게 전환하여 사용자가 각 작업과 실시간 상호작용할 수 있도록 한다.
*   <span style="color: var(--c-bluTexSec);">Response time</span>은 1초 미만이어야 한다.
*   여러 작업이 동시에 실행될 준비가 되어 있으면 <span style="color: rgb(0, 109, 215);"><strong>CPU 스케줄링</strong></span>이 필요하다.
*   <span style="color: rgb(0, 109, 215);"><strong>Virtual memory</strong></span>를 사용하면, 프로세스가 메모리에 완전히 올라와 있지 않아도 실행 가능

<br>

### **Multiprogramming and Multitasking**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-33d1d330-ab89-4759-8dcc-64a5f2f49eb2.png" alt="image.png" style="width: 435px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<table style="min-width: 120px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><th><p><span style="color: var(--c-bluTexSec);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Multiprogramming</mark></strong></span></p></th><th><p><span style="color: var(--c-bluTexSec);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Multiprocessing</mark></strong></span></p></th></tr><tr><td><p><strong>하나의 프로세서</strong></p></td><td><p><strong>두 개의 프로세서</strong></p></td></tr><tr><td><p>하나의 CPU가 여러 프로세스를 실행해야 하므로 한 번에 하나의 프로세스만 실행 가능</p></td><td><p>두 개의 CPU가 각각 다른 프로세스를 동시에 실행 가능</p></td></tr><tr><td><p>프로세서 하나가 번갈아가며 scheduling: <span style="color: rgb(0, 109, 215);"><strong>interleaving</strong></span></p></td><td><ul><li><p>같이 실행: <span style="color: rgb(0, 109, 215);"><strong>overlapping</strong></span></p></li><li><p>번갈아 실행: <span style="color: rgb(0, 109, 215);"><strong>interleaving</strong></span></p></li></ul></td></tr><tr><td><p>실행 중(Running)인 프로세스가 I/O 대기(Blocked) 상태가 되면 다른 프로세스를 실행</p></td><td><p>프로세스가 I/O 대기 상태에 있지 않아도 동시에 여러 작업을 수행 가능 (병렬 처리)</p></td></tr></tbody></table>

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Dual-mode Operation</mark>**

> 운영 체제가 자신과 다른 시스템 구성 요소를 보호할 수 있도록 함

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-fe417c3e-beb4-4c83-af35-025a25f9fd86.png" alt="image.png" style="width: 495px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

*   <span style="color: var(--c-bluTexSec);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">User mode</mark></strong></span>(사용자 모드)와 <span style="color: var(--c-bluTexSec);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Kernel mode</mark></strong></span>(커널 모드)로 구분된다.
*   <span style="color: var(--c-bluTexSec);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Mode bit</mark></strong></span>(모드 비트)는 하드웨어에 의해 제공된다.
*   시스템이 사용자 코드(user mode)와 커널 코드(kernel mode)를 실행 중인지 구별하는 역할을 한다.
*   일부 명령어(<span style="color: rgb(248, 144, 9);"><strong>privileged</strong></span> instructions)는 커널 모드에서만 실행 가능하다.
*   시스템 호출(<span style="color: rgb(0, 109, 215);"><strong>System Call</strong></span>)을 실행하면 <span style="color: rgb(0, 109, 215);"><strong>User mode</strong></span> <span style="color: var(--c-redTexSec);"><strong> → </strong></span> <span style="color: rgb(0, 109, 215);"><strong>kernel mode</strong></span>로 전환, 시스템 호출이 끝나면 다시 사용자 모드로 복귀한다.

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Timer</mark>**

1.  <u>무한 루프 방지</u> 및 프로세스가 <u>CPU를 독점하는 것을 막기</u> 위해 사용된다.
    *   일정 시간이 지나면 강제로 <span style="color: rgb(248, 144, 9);"><strong>인터럽트</strong></span>를 발생시켜 운영 체제가 CPU를 회수함
2.  일정 시간이 지나면 컴퓨터에 인터럽트를 발생하도록 타이머가 설정된다.
    *   인터럽트가 발생하면 현재 실행 중인 프로세스를 멈추고 다른 프로세스에게 CPU를 할당할 수 있음
    *   물리적 클럭에 의해 감소되는 카운터 유지
    *   카운터가 0이 되면 인터럽트 발생

<br>

* * *

## **자원 관리**

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Process Management</mark>**

> **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">프로세스</mark>**: 실행 중인 프로그램 (시스템 내 작업 단위)
> 
> *   프로그램: 수동적 개체 (CPU에서 실행되지 않는 정적인 상태)
> *   프로세스: 능동적 개체 (프로그램이 실행되면 운영체제가 프로세스 생성)

#### **프로세스가 작업을 수행하려면 자원이 필요하다.**

*   CPU, 메모리, I/O, 파일
*   초기화 데이터: 프로그램이 실행될 때 필요한 초기 설정 값, 환경 변수, 입력 데이터 등

<span>👉</span> 프로세스가 종료되면, 운영 체제는 재사용 가능한 자원을 회수함

<table style="min-width: 120px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><th><p><span><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Single-threaded process</mark></strong></span></p></th><th><p><span><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Multi-threaded process</mark></strong></span></p></th></tr><tr><td><p><span style="color: inherit;">하나의 프로그램 카운터</span></p></td><td><p><span style="color: inherit;">스레드마다 하나의 프로그램 카운터</span></p></td></tr><tr><td><p>다음에 실행할 명령어의 위치를 지정함</p></td><td><p>여러 개의 실행 흐름을 가짐</p></td></tr><tr><td><p>명령어를 순차적으로 하나씩 실행하며 완료될 때까지 진행됨</p></td><td><p>각 스레드가 독립적인 PC를 가지고, 동시에 실행 가능</p></td></tr><tr><td><p>한 개의 실행 흐름을 따라 순차적 실행</p></td><td><p>여러 작업을 병렬적으로 수행할 수 있음</p></td></tr></tbody></table>

> <span style="color: rgb(44, 44, 43);"><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">스레드(Thread)</mark></strong>: 프로세스 내부에서 실제 작업을 수행하는 실행 단위</span>

<br>

#### **Process Management Activities**

> 운영체제는 프로세스 관리를 위해 다음과 같은 작업 수행

1.  운영 체제는 새로운 프로세스를 생성하거나, 실행이 끝난 프로세스를 삭제하는 기능을 제공
2.  실행 중인 프로세스를 일시적으로 중지하고, 다시 실행하도록 관리
3.  여러 개의 프로세스가 동시에 실행될 때 데이터의 일관성을 유지하도록 조정
4.  프로세스 간 데이터를 주고받을 수 있도록 통신 기능을 제공함
5.  두 개 이상의 프로세스가 서로 상대방이 가진 자원을 기다리면서 영원히 멈추는 상태인 데드락(Deadlock) 핸들링

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Memory Management</mark>**

*   프로그램을 실행하려면 모든(또는 일부) <u>명령어가 메모리에 있어야 함</u>
*   프로그램이 필요로 하는 모든(또는 일부) <u>데이터도 메모리에 있어야 함</u>
*   **메모리 관리(Memory Management)**는 어떤 데이터가 언제 메모리에 위치할지를 결정함
    *   어떤 데이터와 명령어를 언제 메모리에 적재하고, 언제 제거할지를 결정함
    *   CPU 활용도 최적화 및 사용자 응답 속도 향상
        *   자주 사용되는 데이터는 RAM에 유지하고, 필요 없는 데이터는 제거하여 성능을 최적화함

<br>

#### **Memory Management Activities**

> 운영체제는 메모리 관리를 위해 다음과 같은 작업 수행

1.  현재 어떤 부분의 메모리가 사용 중인지, 누가 사용 중인지 추적
2.  어떤 프로세스와 데이터를 메모리로 이동시키거나 제거할지 결정
3.  필요에 따라 메모리 공간을 할당 및 해제

<br>

#### **두 단계의 메모리 계층 구조에서 성능(접근 시간)**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-55b5d8e0-8b6f-472a-8165-5a985078a0a0.png" alt="image.png" style="width: 367px; max-width: 100%; height: auto;"><figcaption></figcaption></figure><figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-2b4013a7-efed-488a-8088-1e18f32bbad8.png" alt="image.png" style="width: 223px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<table style="min-width: 120px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><th><p><span><strong>T₁: Level 1 (L1) 메모리 접근 시간</strong></span></p></th><th><p><span><strong>T₂: Level 2 (L2) 메모리 접근 시간</strong></span></p></th></tr><tr><td><p>L1 메모리는 빠른 저장소(예: CPU 캐시)</p></td><td><p>L2는 L1보다 느린 저장소(예: RAM)</p></td></tr><tr><td><p>T₁은 L1에 데이터가 있을 때의 접근 시간(가장 빠름)</p></td><td><p>T₂는 L1에 데이터가 없어서 L2에서 가져와야 하는 경우의 접근 시간(느림)</p></td></tr></tbody></table>

> <span><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Hit Ratio</mark>: </strong></span> CPU가 데이터를 찾을 때 L1에서 찾는 비율<br>
> → 히트율이 높을수록 L1에서 데이터를 빠르게 찾을 확률이 높음

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-b499d4e3-9896-435c-8816-767b3e8c2d52.png" alt="image.png" style="width: 100%; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

*   Hit Ratio = 1 → L1에서만 접근 → 평균 접근 시간은 T₁
*   Hit Ratio = 0 → L1에 없음 → L2까지 접근해야 해서 평균 접근 시간은 T₁ + T₂

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Caching</mark>**

*   컴퓨터의 여러 계층에서 수행됨 (하드웨어, 운영 체제, 소프트웨어 포함)
*   사용 중인 정보는 <u>느린 저장소에서 빠른 저장소로 임시 복사</u>됨
    *   주 메모리는 2차 저장소(디스크)에 대한 캐시로 볼 수 있음
*   더 빠른 저장소(캐시)는 먼저 확인되어 정보가 있는지 검사함
    *   정보가 캐시에 있으면 → 캐시에서 직접 사용 (빠름)
    *   없으면 → 데이터를 캐시에 복사한 후 사용
*   캐시는 크기가 제한됨(캐시 관리는 중요한 설계 문제)
*   캐시 크기와 교체 정책(Cache replacement policy)이 성능에 영향을 줌

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">File-system Management</mark>**

> ✅ 운영 체제는 <u>정보를 저장하는 통합된 논리적 구조</u>를 제공함<br>
> 👉 물리적 저장 장치의 특성을 논리적 저장 단위인 "<span style="color: rgb(0, 109, 215);"><strong>파일(file)</strong></span>"로 추상화함<br>
> ✏️ 각 저장 매체는 디스크 드라이브와 같은 장치에 의해 관리됨

*   파일들은 일반적으로 <span style="color: rgb(0, 109, 215);"><strong>디렉터리 구조</strong></span>로 조직됨
*   대부분의 시스템에서는 "<span style="color: rgb(0, 109, 215);"><strong>접근 제어 (Access Control)</strong></span>" 기능을 사용하여 누가 어떤 파일에 접근할 수 있는지 결정함

<br>

#### **File-system Management Activities**

> 운영체제는 파일 시스템 관리를 위해 다음과 같은 작업 수행

1.  파일이나 디렉토리 생성/삭제
2.  파일이나 디렉토리 권한 관리
3.  파일과 스토리지 매핑
4.  파일 백업

<br>

### **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Mass-Storage Management</mark>**

> 일반적으로 디스크는 주 메모리에 저장할 수 없는 데이터, 장기간 보관해야 하는 데이터를 저장하는 용도

*   디스크 장착 및 제거 (Mounting and unmounting)
    *   <span style="color: rgb(0, 109, 215);"><strong>Mounting</strong></span>: 운영체제가 디스크를 인식하고 접근할 수 있도록 연결하는 과정
    *   <span style="color: rgb(0, 109, 215);"><strong>Unmounting</strong></span>: 디스크를 안전하게 제거할 수 있도록 OS에서 연결을 해제하는 과정
*   빈 공간 관리
*   저장 공간 할당
*   디스크 스케줄링
    *   디스크의 읽기/쓰기 요청이 여러 개일 때, 어떤 순서로 처리할지 결정하는 과정
*   파티셔닝
    
    *   하나의 물리적 디스크를 여러 개의 논리적 파티션으로 나누는 과정
    *   파티션은 독립적인 디스크처럼 사용 가능
    
    ⇒ OS와 데이터 영역을 분리하여 안전성 증가
    
*   보호 기능

<br>

* * *

## **Protection & Security**

> *   **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Protection</mark>**: 운영 체제가 정의한 리소스에 대한 프로세스 또는 사용자의 접근을 제어하는 모든 메커니즘
> *   **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Security</mark>**: 시스템 및 운영체제를 내부 및 외부 공격으로부터 방어하는 것

<span style="color: rgb(207, 81, 72);"><strong>✅ 운영 체제는 일반적으로 사용자를 구별하여 권한을 결정함</strong></span>

*   **사용자 ID** (User identities, **User ID**, Security ID)
    *   사용자마다 이름과 고유 번호(associated number)를 포함
    *   User ID는 해당 사용자의 모든 파일 및 프로세스와 연결되며, 접근 제어를 결정하는 데 사용됨
*   **그룹 ID** (**Group ID**)
    *   여러 사용자를 하나의 그룹으로 정의하여 접근 권한을 관리할 수 있음
    *   그룹 ID는 각 프로세스 및 파일과 연결됨

<br>

* * *

## **Computing Environments - <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Virtualization</mark>**

<figure style="text-align: center; margin: 1em 0px;"><img src="/assets/images/posts/editor-8dae7a0d-367d-402b-a0a9-3662ec0a2874.png" alt="image.png" style="width: 443px; max-width: 100%; height: auto;"><figcaption></figcaption></figure>

<table style="min-width: 120px;"><colgroup><col style="min-width: 60px;"><col style="min-width: 60px;"></colgroup><tbody><tr><th><p><span><strong>일반적인 운영 체제 환경</strong></span></p></th><th><p><span><strong>가상화 환경(Virtualization)</strong></span></p></th></tr><tr><td><p>하드웨어 위에 커널이 직접 실행됨</p></td><td><p>하드웨어 위에 <span style="color: rgb(56, 125, 201);"><strong>Virtual Machine Manager(VMM)</strong></span> 추가</p></td></tr><tr><td><p>커널이 프로세스를 직접 관리</p></td><td><p>각 가상 머신(VM1, VM2, VM3)</p></td></tr><tr><td><p>모든 Processes 동일한 커널을 공유</p></td><td><p>각 가상 머신이 개별 커널을 가지며, 각 프로세스가 독립적으로 실행</p></td></tr><tr><td><p>한 개의 운영 체제(OS)만 실행 가능</p></td><td><p>각각의 VM은 독립적인 OS를 실행할 수 있음</p></td></tr></tbody></table>

### **가상화의 장점**

1.  하드웨어 자원의 효율적 활용 → 여러 OS를 동시에 실행 가능
2.  프로세스 격리 → 한 VM에서 문제가 발생해도 다른 VM에 영향을 주지 않음
3.  서버 통합 및 관리 용이 → 여러 개의 물리적 서버를 하나의 하드웨어에서 운영 가능

<br>

* * *

## **<mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Distributed Systems</mark> (분산 컴퓨팅)**

> 서로 분리된, 이기종(heterogeneous) 시스템들이 네트워크를 통해 연결된 환경

<br>

### <span><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">네트워크</mark>(Network)</strong></span>

*   분산 시스템에서 각 시스템(노드) 간의 데이터를 주고받는 통신 경로
*   통신 경로이며, 가장 일반적인 프로토콜은 <span style="color: rgb(0, 109, 215);"><strong>TCP/IP</strong></span>
    *   로컬 영역 네트워크 (**LAN, Local Area Network**)
        *   좁은 지역(학교, 회사, 연구소 등)에서 사용되는 네트워크 (와이파이 등)
    *   광역 네트워크 (**WAN, Wide Area Network**)
        *   LAN보다 더 넓은 범위(도시, 국가, 대륙)를 연결하는 네트워크 (인터넷 등)

<br>

### <span><strong><mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">네트워크 운영 체제</mark>(Network Operating System)</strong></span>

> 네트워크를 통해 연결된 시스템 간의 기능을 제공

*   통신 방식(Communication Scheme) 지원 → 시스템 간 메시지 교환 가능
    *   이메일 서버, 채팅 서버, 파일 공유 시스템(NFS, SMB) 등
*   하나의 단일 시스템처럼 동작하는 환상(Illusion of a single system) 제공
    *   여러 개의 컴퓨터가 마치 하나의 거대한 컴퓨터처럼 작동하도록 만듦
    *   클라우드 스토리지(Google Drive, Dropbox) 등