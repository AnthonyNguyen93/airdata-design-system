import * as React from 'react';
import {
  Card,
  Divider,
  Empty,
  Skeleton,
  Button,
  Badge,
} from '@airdata/design-system';

export function LibraryShowcase() {
  const [skeletonLoading, setSkeletonLoading] = React.useState<boolean>(true);
  const [narrowContainer, setNarrowContainer] = React.useState<boolean>(false);

  return (
    <div
      id="library-showcase-root"
      style={{
        padding: '24px',
        maxWidth: '1360px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px',
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif",
      }}
    >
      {/* Header Intro */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
                Thư viện Thành phần Nền tảng (Foundation Expansion v1)
              </h1>
              <Badge variant="brand" appearance="subtle" size="sm">
                4 Components Mới
              </Badge>
            </div>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748B', maxWidth: '800px', lineHeight: 1.5 }}>
              Trình diễn 4 component mở rộng theo đặc tả Figma native audit: <strong>Card</strong> (4085:10005),{' '}
              <strong>Divider</strong> (4085:10431), <strong>Empty</strong> (4085:10475), và <strong>Skeleton</strong> (4085:11101).
              Đảm bảo hỗ trợ hiển thị tiếng Việt, các biến thể kích thước, bố cục hẹp/rộng và lồng ghép ngữ cảnh thực tế.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button
              id="btn-toggle-skeleton-load"
              variant={skeletonLoading ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => setSkeletonLoading(!skeletonLoading)}
            >
              {skeletonLoading ? 'Hiện Dữ liệu Thực' : 'Bật Trạng thái Loading'}
            </Button>
            <Button
              id="btn-toggle-narrow-container"
              variant="subtle"
              size="sm"
              onClick={() => setNarrowContainer(!narrowContainer)}
            >
              {narrowContainer ? 'Mở rộng Chiều rộng' : 'Thu hẹp Container (340px)'}
            </Button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: CARD COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-card-showcase"
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              1. Card Component (Figma 4085:10005)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              6 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Hỗ trợ 2 kích thước (small/medium), viền bao quanh (bordered), tiêu đề chính/phụ, nút thao tác góc trên (extra), ảnh bìa (cover) và thanh công cụ chân card (actions).
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: narrowContainer ? '340px' : 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
            transition: 'grid-template-columns 200ms ease',
          }}
        >
          {/* Card 1: Default Medium with Title, Subtitle, Extra and Actions */}
          <Card
            id="card-sample-medium-actions"
            size="medium"
            bordered={true}
            title="Chi tiết đặt chỗ"
            subtitle="Chuyến bay VN216 · Hạng Thương gia"
            extra={<a href="#more">Chi tiết &gt;</a>}
            actions={[
              <button key="1" type="button" onClick={() => alert('Đổi vé')}>Đổi vé</button>,
              <button key="2" type="button" onClick={() => alert('In thẻ lên tàu')}>In thẻ</button>,
              <button key="3" type="button" onClick={() => alert('Hủy vé')}>Hủy chỗ</button>,
            ]}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#64748B' }}>Hành trình:</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Hà Nội (HAN) → TP.HCM (SGN)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#64748B' }}>Giờ cất cánh:</span>
                <span style={{ fontWeight: 500, color: '#0F172A' }}>08:30 · 15/11/2026</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#64748B' }}>Hành khách:</span>
                <span style={{ fontWeight: 500, color: '#0F172A' }}>Nguyễn Văn An (Người lớn)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#64748B' }}>Trạng thái:</span>
                <Badge variant="success" size="sm">Đã xuất vé</Badge>
              </div>
            </div>
          </Card>

          {/* Card 2: Small size, Bordered, Long Vietnamese Text */}
          <Card
            id="card-sample-small-longtext"
            size="small"
            bordered={true}
            hoverable={true}
            title="Quy định hành lý miễn cước"
            subtitle="Áp dụng toàn bộ chặng bay nội địa"
            extra={<Badge variant="info" appearance="subtle" size="sm">Chính sách mới</Badge>}
          >
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 8px' }}>
                Mỗi hành khách được mang theo tối đa <strong>01 kiện hành lý xách tay</strong> (không quá 10kg) và{' '}
                <strong>01 kiện hành lý ký gửi</strong> (không quá 23kg đối với hạng Phổ thông, 32kg đối với hạng Thương gia).
              </p>
              <p style={{ margin: 0, color: '#64748B', fontSize: '12px' }}>
                Các kiện hành lý quá cước hoặc mang theo vật phẩm thuộc danh mục kiểm soát đặc biệt cần được khai báo tại quầy thủ tục sân bay ít nhất 90 phút trước giờ khởi hành dự kiến.
              </p>
            </div>
          </Card>

          {/* Card 3: Card with Cover Image and Meta */}
          <Card
            id="card-sample-cover-meta"
            size="medium"
            bordered={true}
            cover={
              <div
                style={{
                  height: '140px',
                  background: 'linear-gradient(135deg, #16610E 0%, #1E293B 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  padding: '16px',
                  textAlign: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.01em' }}>
                    Airdata Premium Fleet
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '4px' }}>
                    Boeing 787-9 Dreamliner & Airbus A350
                  </div>
                </div>
              </div>
            }
            actions={[
              <a key="1" href="#specs" style={{ color: '#16610E', textDecoration: 'none' }}>Thông số</a>,
              <a key="2" href="#seats" style={{ color: '#16610E', textDecoration: 'none' }}>Sơ đồ ghế</a>,
            ]}
          >
            <Card.Meta
              avatar={
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: '#16610E',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '16px',
                  }}
                >
                  VN
                </div>
              }
              title="Đội bay Thân rộng Hiện đại"
              description="Tiêu chuẩn dịch vụ 5 sao với không gian để chân rộng rãi, hệ thống lọc không khí HEPA và cổng sạc USB-C tại tất cả các vị trí ghế."
            />
          </Card>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: DIVIDER COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-divider-showcase"
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              2. Divider Component (Figma 4085:10431)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              6 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Hỗ trợ phân cách ngang (horizontal) và dọc (vertical), kiểu nét đứt (dashed), nhãn tiêu đề với 3 hướng căn chỉnh (left, center, right) và kiểu chữ thường/đậm.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Sub-block A: Horizontal Solid & Dashed */}
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              A. Đường phân cách cơ bản (Nét liền & Nét đứt)
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Đoạn văn phía trên đường phân cách nét liền.</div>
            <Divider id="divider-horizontal-solid" />
            <div style={{ fontSize: '13px', color: '#64748B' }}>Đoạn văn ở giữa, phân cách với đoạn dưới bằng đường nét đứt (dashed).</div>
            <Divider id="divider-horizontal-dashed" dashed={true} />
            <div style={{ fontSize: '13px', color: '#64748B' }}>Đoạn văn phía dưới đường phân cách.</div>
          </div>

          {/* Sub-block B: Horizontal with Text (Orientations: Center, Left, Right) */}
          <div style={{ marginTop: '8px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              B. Đường phân cách có nhãn tiêu đề (Title & Orientations)
            </div>

            <Divider id="divider-text-center" orientation="center">
              Thông tin chi tiết vé máy bay (Center)
            </Divider>

            <Divider id="divider-text-left" orientation="left" dashed={true}>
              Tài liệu & Chứng từ đính kèm (Left - Dashed)
            </Divider>

            <Divider id="divider-text-right" orientation="right">
              Chính sách hủy & Hoàn tiền (Right)
            </Divider>

            <Divider id="divider-text-plain" plain={true} orientation="center">
              Nhãn kiểu chữ mỏng (Plain style)
            </Divider>
          </div>

          {/* Sub-block C: Vertical Dividers */}
          <div style={{ marginTop: '8px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              C. Đường phân cách dọc (Vertical Divider trong thanh công cụ / breadcrumb)
            </div>
            <div
              id="divider-vertical-demo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#F8FAFC',
                padding: '8px 16px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                fontSize: '13px',
              }}
            >
              <a href="#hanoi" style={{ color: '#16610E', textDecoration: 'none', fontWeight: 500 }}>Hà Nội</a>
              <Divider id="divider-vertical-1" type="vertical" />
              <a href="#danang" style={{ color: '#16610E', textDecoration: 'none', fontWeight: 500 }}>Đà Nẵng</a>
              <Divider id="divider-vertical-2" type="vertical" dashed={true} />
              <a href="#nhatrang" style={{ color: '#16610E', textDecoration: 'none', fontWeight: 500 }}>Nha Trang</a>
              <Divider id="divider-vertical-3" type="vertical" />
              <span style={{ color: '#64748B' }}>TP. Hồ Chí Minh</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: EMPTY COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-empty-showcase"
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              3. Empty Component (Figma 4085:10475)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              1 Variant Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Minh họa trạng thái trống dữ liệu với chuỗi chuẩn Figma "Chưa có dữ liệu", cho phép tùy biến thông báo phụ (description) và nút hành động (extra).
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Empty 1: Figma Default */}
          <div
            style={{
              border: '1px dashed #CBD5E1',
              borderRadius: '8px',
              padding: '16px',
              backgroundColor: '#FAFAFA',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', marginBottom: '8px' }}>
              Trạng thái mặc định theo Figma:
            </div>
            <Empty id="empty-default-sample" />
          </div>

          {/* Empty 2: Custom Message, Description and Action Button */}
          <div
            style={{
              border: '1px dashed #CBD5E1',
              borderRadius: '8px',
              padding: '16px',
              backgroundColor: '#FAFAFA',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', marginBottom: '8px' }}>
              Tùy biến mô tả và nút thao tác:
            </div>
            <Empty
              id="empty-custom-action-sample"
              message="Không tìm thấy chuyến bay phù hợp"
              description="Không có hành trình bay thẳng trong ngày bạn đã chọn. Vui lòng chọn ngày khác hoặc chuyển sang chặng bay nối chuyến."
              extra={
                <Button variant="primary" size="sm" onClick={() => alert('Đặt lại bộ lọc')}>
                  Đặt lại bộ lọc tìm kiếm
                </Button>
              }
            />
          </div>

          {/* Empty 3: Placed inside a Card Container */}
          <Card
            id="card-with-empty-inside"
            size="medium"
            bordered={true}
            title="Lịch sử đối soát thanh toán"
            subtitle="Kỳ đối soát tháng 10/2026"
            extra={<Button variant="subtle" size="sm">Tải lại</Button>}
          >
            <Empty
              id="empty-inside-card"
              message="Chưa có dữ liệu đối soát"
              description="Hóa đơn kỳ này đang được tổng hợp tự động vào cuối ngày."
            />
          </Card>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: SKELETON COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-skeleton-showcase"
        style={{
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              4. Skeleton Component (Figma 4085:11101)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              1 Variant Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Khung xương placeholder mô phỏng bố cục đang tải dữ liệu với hiệu ứng pulse nhấp nháy êm dịu, hỗ trợ avatar, tiêu đề, đoạn văn và tự động tắt chuyển động khi người dùng bật `prefers-reduced-motion`.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Skeleton 1: Standard Multiline */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '20px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', marginBottom: '16px' }}>
              Tiêu đề + 3 dòng đoạn văn:
            </div>
            <Skeleton id="skeleton-standard-sample" active={true} />
          </div>

          {/* Skeleton 2: With Avatar Placeholder */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '20px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', marginBottom: '16px' }}>
              Kèm Avatar tròn + Đoạn văn:
            </div>
            <Skeleton
              id="skeleton-avatar-sample"
              avatar={{ shape: 'circle', size: 'default' }}
              paragraph={{ rows: 3 }}
              active={true}
            />
          </div>

          {/* Skeleton 3: Standalone Primitives */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '20px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
              Các khối riêng lẻ (Button, Input, Image):
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Skeleton.Button id="skeleton-btn-1" active={true} size="default" />
              <Skeleton.Button id="skeleton-btn-2" active={true} shape="round" />
              <Skeleton.Avatar id="skeleton-avatar-square" shape="square" active={true} />
            </div>
            <div>
              <Skeleton.Input id="skeleton-input-block" active={true} block={true} />
            </div>
          </div>
        </div>

        {/* Section 4B: Skeleton Placed Inside a Card Container with Toggle */}
        <div style={{ marginTop: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Lồng ghép Skeleton vào Card container (Bật/tắt trạng thái tải):
          </div>

          <Card
            id="card-with-skeleton-inside"
            size="medium"
            bordered={true}
            title={skeletonLoading ? 'Đang đồng bộ dữ liệu chuyến bay...' : 'Chuyến bay VN216 · Khởi hành đúng giờ'}
            subtitle={skeletonLoading ? 'Hệ thống đang tải thông tin mới nhất' : 'Cập nhật cách đây 2 phút'}
            extra={
              <Button
                id="btn-inline-toggle-card-skeleton"
                variant="subtle"
                size="sm"
                onClick={() => setSkeletonLoading(!skeletonLoading)}
              >
                {skeletonLoading ? 'Mô phỏng Xong' : 'Mô phỏng Tải lại'}
              </Button>
            }
          >
            <Skeleton
              id="skeleton-in-card-content"
              loading={skeletonLoading}
              avatar={{ shape: 'square', size: 48 }}
              paragraph={{ rows: 3 }}
              active={true}
            >
              {/* Actual content rendered when loading=false */}
              <div id="card-actual-content" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '6px',
                    backgroundColor: '#16610E',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '18px',
                    flexShrink: 0,
                  }}
                >
                  VN
                </div>
                <div style={{ flex: 1, fontSize: '14px', lineHeight: 1.6, color: '#334155' }}>
                  <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '15px', marginBottom: '4px' }}>
                    Boeing 787-9 Dreamliner · Số hiệu đăng bạ VN-A861
                  </div>
                  <div>
                    Chuyến bay khởi hành từ Cửa 15, Sân bay Nội Bài (HAN). Hành khách đã có thể bắt đầu làm thủ tục ký gửi hành lý và nhận thẻ lên tàu trực tuyến.
                  </div>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                    <Badge variant="success" size="sm">Cửa khởi hành đã mở</Badge>
                    <Badge variant="info" appearance="subtle" size="sm">Thời tiết thuận lợi</Badge>
                  </div>
                </div>
              </div>
            </Skeleton>
          </Card>
        </div>
      </section>
    </div>
  );
}
