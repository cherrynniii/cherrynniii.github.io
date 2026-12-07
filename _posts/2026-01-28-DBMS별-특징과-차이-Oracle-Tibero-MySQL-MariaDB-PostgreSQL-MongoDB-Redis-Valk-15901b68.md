---
title: DBMS별 특징과 차이(Oracle, Tibero, MySQL, MariaDB, PostgreSQL, MongoDB,
  Redis/Valkey, MS SQL SERVER)
date: 2026-01-28 17:33:37 +0900
categories:
  - CS
subcategory: 데이터베이스
tags:
  - 데이터베이스
  - DBMS
---
## **RDBMS**

> Oracle, Tibero, MySQL, MariaDB, PostgreSQL, MSSQL Server

데이터를 행과 열로 구성된 <span style="color: rgb(0, 109, 215);"><strong>테이블</strong></span>에 저장하고, 테이블 간 관계를 정의하여 <span style="color: rgb(0, 109, 215);"><strong>SQL</strong></span>로 데이터를 관리한다.<br>
데이터의 정합성과 무결성 보장에 강점이 있다.<br>
 

### 1) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Oracle</mark>

Oracle Corporation에서 개발한 상용 RDBMS으로, 대규모 데이터 처리와 안정적인 트랜잭션 관리, 고가용성이 중요한 시스템(금융/공공/대기업 등)에 널리 사용된다.<br>
그러나 높은 상용 라이선스 비용과 복잡한 구성 및 운영, 전문 지식을 요구한다.

*   **PL/SQL**: SQL에 변수, 조건문, 반복문 등의 절차적 프로그래밍 기능을 추가한 언어
*   **Oracle RAC**: 여러 서버의 DB 인스턴스가 하나의 데이터베이스를 공유하여 부하 분산 및 고가용성 확보
*   **Data Guard**: 운영 DB의 변경 사항을 대기 DB에 반영하여 장애 및 재해에 대비
*   **RMAN**: 데이터베이스 백업, 복원 및 복구를 지원하는 도구
*   **ASM**: 데이터베이스 파일과 디스크를 효율적으로 관리하는 스토리지 관리 기능

<br>

### 2) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Tibero</mark>

티맥스티베로에서 독자적으로 개발한 국산 RDBMS이다.<br>
<u>Oracle과의 높은 호환성</u>을 가지고 있어, Oracle 대비 도입/운영 비용을 절감할 수 있다.<br>
그러나 Oracle 대비 글로벌 생태계 및 커뮤니티 규모가 작고, Oracle과 모든 기능이 완벽하게 호환되는 것은 아니다.

*   **Oracle 호환성**: SQL, PL/SQL, 패키지, 트리거 등을 지원하여 Oracle에서의 마이그레이션 부담을 줄일 수 있음
*   <span><strong>TAC (Tibero Active Cluster)</strong>: 여러 DB 인스턴스가 하나의 데이터베이스를 공유하여 부하 분산 및 고가용성 확보 (Oracle RAC와 유사)</span>
*   <span><strong>TSC (Tibero Standby Cluster)</strong>: 운영 DB의 변경 사항을 대기 DB에 복제하여 장애 및 재해에 대비 (Oracle Data Guard와 유사)</span>
*   <span><strong>TAS (Tibero Active Storage)</strong>: 데이터베이스 파일 및 디스크를 관리하는 스토리지 기능 (Oracle ASM과 유사)</span>

<br>

### <span>3) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">MySQL</mark></span>

Oracle Corporation에서 관리하는 오픈소스 기반 RDBMS으로, 웹 애플리케이션과 서비스의 데이터베이스로 널리 사용된다.<br>
무료 Community Edition을 제공하고, 풍부한 커뮤니티와 기술 자료를 지니고 있다.<br>
또한 다양한 개발 환경과의 호환성을 지니고 있다.<br>
일부 고급 관리/보안 기능은 상용 에디션에서 제공한다.

*   <span><strong>스토리지 엔진</strong>: InnoDB, MyISAM 등 여러 스토리지 엔진을 지원하며 테이블별로 선택 가능</span>
*   <span><strong>InnoDB</strong>: 기본 스토리지 엔진으로 ACID 트랜잭션, MVCC, 행 단위 잠금, 외래 키 지원</span>
*   <span><strong>Replication</strong>: Binary Log를 기반으로 데이터를 복제하여 읽기 부하 분산 및 장애 대비 가능</span>
*   <span><strong>InnoDB Cluster</strong>: Group Replication을 기반으로 고가용성 및 자동 장애 조치(Failover) 지원</span>
*   <span><strong>백업 및 복구</strong>: mysqldump를 이용한 논리적 백업과 Binary Log를 이용한 시점 복구(PITR) 지원</span>

 <br>
 

### 4) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">MariaDB</mark>

MySQL의 초기 개발자들이 <u>MySQL에서 파생</u>하여 개발한 오픈소스 RDBMS이다.<br>
MySQL과 높은 호환성을 가지지만, 현재는 독자적인 기능과 개발 방향을 갖는다.

*   <span><strong>MySQL 호환성</strong>: SQL 문법, 프로토콜, 클라이언트 도구 등이 유사하여 마이그레이션 부담을 줄일 수 있음</span>
*   <span><strong>스토리지 엔진</strong>: InnoDB를 기본으로 사용하며 Aria, Spider, ColumnStore 등 다양한 엔진 지원</span>
*   <span><strong>Galera Cluster</strong>: 여러 DB 노드에서 읽기와 쓰기가 가능한 Multi-Primary 복제를 통해 고가용성 확보</span>
*   <span><strong>Spider</strong>: 여러 서버에 데이터를 분산 저장하는 샤딩 지원</span>
*   <span><strong>ColumnStore</strong>: 열 지향 저장 방식으로 대용량 데이터 분석 지원</span>
*   <span><strong>MariaDB Backup</strong>: 물리적 백업 및 증분 백업 지원</span>

<br>

### 5) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">PostgreSQL</mark>

오픈소스 객체 관계형 데이터베이스 관리 시스템(ORDBMS)으로, 관계형 데이터베이스의 기능에 사용자 정의 데이터 타입, 함수 등의 확장 기능을 제공한다.<br>
데이터 무결성, SQL 표준 준수, 높은 확장성이 특징이다.

*   <span><strong>객체 관계형 모델</strong>: 사용자 정의 데이터 타입, 함수, 연산자 등을 지원</span>
*   <span><strong>JSON/JSONB</strong>: 관계형 데이터뿐만 아니라 비정형 문서 형태의 데이터도 저장 및 조회 가능</span>
*   <span><strong>다양한 인덱스</strong>: B-Tree, Hash, GIN, GiST, BRIN 등 다양한 인덱스 지원</span>
*   <span><strong>MVCC 및 VACUUM</strong>: 여러 버전의 데이터로 동시성을 제어하며, VACUUM을 통해 불필요해진 행 버전의 공간을 재사용</span>
*   <span><strong>WAL(Write-Ahead Logging)</strong>: 데이터 변경 사항을 로그에 먼저 기록하여 장애 복구 및 복제, 시점 복구(PITR) 지원</span>
*   <span><strong>확장 모듈</strong>: PostGIS(공간 데이터 처리), pgvector(벡터 검색) 등 추가 기능 지원</span>

<br>

### 6) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">MS SQL Server(MSSQL)</mark>

Microsoft에서 개발한 상용 RDBMS으로, 기업의 업무 시스템, ERP, 데이터 분석 등에 사용된다.<br>
Windows와 Linux 환경을 지원하며 Microsoft의 제품 및 서비스와 연동성이 높다.<br>
편리한 GUI 관리 도구를 제공하고, Microsoft 제품과 높은 연동성을 지니고 있다.

*   <span><strong>T-SQL(Transact-SQL)</strong>: SQL에 변수, 조건문, 반복문, 예외 처리 등의 절차적 프로그래밍 기능을 추가한 언어</span>
*   <span><strong>SSMS(SQL Server Management Studio)</strong>: 데이터베이스 관리, 쿼리 실행, 성능 분석 등을 지원하는 GUI 도구</span>
*   <span><strong>Always On Availability Groups</strong>: 여러 서버에 데이터를 복제하여 고가용성 및 장애 조치(Failover) 지원</span>
*   <span><strong>SQL Server Agent</strong>: 백업, 배치 작업, 유지보수 작업 등의 스케줄링 및 자동화 지원</span>
*   <span><strong>Columnstore Index</strong>: 열 지향 저장 방식을 활용하여 대용량 데이터 분석 성능 향상</span>
*   <span><strong>백업 및 복구</strong>: 전체 백업, 차등 백업, 트랜잭션 로그 백업 및 시점 복구(PITR) 지원</span>
    
    <br>
    
    <br>
    

## **NoSQL**

> MongoDB, Redis, Valkey

관계형 테이블 구조에 얽매이지 않고 Key-Value, Document, Graph 등 다양한 형태로 데이터를 저장하고 관리하는 <u>비관계형 데이터베이스</u>이다.<br>
유연한 데이터 구조와 수평적 확장에 강점이 있다. (샤드 키 등을 기준으로 데이터를 여러 서버에 분산하기 용이)<br>
 

### 1) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">MongoDB</mark>

문서 지향 NoSQL 데이터베이스로, 데이터를 JSON과 유사한 <span style="color: rgb(0, 109, 215);"><strong>BSON 형식</strong></span>의 문서로 저장한다.<br>
유연한 스키마와 수평적 확장성을 지니고 있으며, 대규모 데이터 처리에 적합하다.<br>
그러나 데이터 중복에 따라 저장 공간이 증가할 수 있고, 외래 키 제약 조건을 미지원한다.

*   **유연한 스키마**: 동일한 Collection 내에서도 Document마다 서로 다른 필드와 구조를 가질 수 있음
*   <span><strong>Replica Set</strong>: 여러 DB 인스턴스에 데이터를 복제하여 고가용성 및 자동 장애 조치 지원</span>
*   <span><strong>Sharding</strong>: 샤드 키를 기준으로 데이터를 여러 서버에 분산하여 읽기·쓰기 부하 분산 및 수평적 확장 지원</span>
*   <span><strong>Balancer</strong>: 샤드 간 데이터 분포를 확인하고 데이터 범위를 이동하여 불균형 완화</span>
*   <span><strong>Aggregation Pipeline</strong>: 여러 처리 단계를 통해 데이터 필터링, 그룹화, 집계 등의 연산 수행</span>
*   **트랜잭션**<span>: 단일 Document의 원자적 연산뿐만 아니라 여러 Document에 걸친 ACID 트랜잭션도 지원</span>

<br>

### <span>2) <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Redis</mark> / <mark data-color="#fff2cc" style="background-color: rgb(255, 242, 204); color: inherit;">Valkey</mark></span>

<span>인메모리 기반 </span> <span style="color: rgb(0, 109, 215);"><strong>Key-Value NoSQL 데이터베이스</strong></span><span>로, 데이터를 주로 메모리에 저장하여 빠른 읽기/쓰기 처리가 가능하다.</span><br>
<span>캐싱, 세션 관리, 실시간 데이터 처리 등에 주로 사용된다.</span><br>
<span>빠른 응답 속도와 다양한 자료 구조를 지원하고, 수평적 확장 및 고가용성을 지원한다.</span><br>
<span>그러나 메모리 용량을 잘 관리하여야 한다.</span>

*   <span><strong>다양한 자료구조</strong>: String, List, Hash, Set, Sorted Set, Stream 등 지원</span>
*   <span><strong>TTL(Time To Live)</strong>: 데이터의 유효기간을 설정하여 만료 시 자동 삭제</span>
*   <span><strong>RDB</strong>: 특정 시점의 데이터 상태를 스냅샷으로 디스크에 저장</span>
*   <span><strong>AOF</strong>: 데이터 변경 명령을 파일에 기록하여 재시작 시 데이터 복구</span>
*   <span><strong>Replication</strong>: Primary-Replica 구조를 통한 데이터 복제 및 읽기 부하 분산</span>
*   <span><strong>Sentinel</strong>: 서버 상태 모니터링 및 자동 장애 조치(Failover) 지원</span>
*   <span><strong>Cluster</strong>: 16,384개의 해시 슬롯을 기반으로 데이터를 분산하여 읽기·쓰기 부하 분산 및 수평적 확장 지원</span>
*   <span><strong>Eviction</strong>: 메모리 한도에 도달했을 때 설정된 정책에 따라 기존 데이터 제거</span>