import * as React from 'react';
import {
  Card,
  Divider,
  Empty,
  Skeleton,
  Descriptions,
  Statistic,
  List,
  Timeline,
  Avatar,
  Tag,
  Segmented,
  InputNumber,
  Collapse,
  Drawer,
  Steps,
  Result,
  Button,
  Badge,
  Rate,
  Slider,
  Upload,
  UploadFile,
  notification,
  NotificationNotice,
} from '@airdata/design-system';

const SmileCustomIcon: React.FC<{ filled?: boolean }> = ({ filled }) => (
  <svg
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill={filled ? '#FADB14' : '#E2E8F0'}
    aria-hidden="true"
    className="ds-rate__star-svg"
  >
    <path d="M10 0C4.48 0 0 4.48 0 10s4.48 10 10 10 10-4.48 10-10S15.52 0 10 0zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-3.5-9c.83 0 1.5-.67 1.5-1.5S7.33 6 6.5 6 5 6.67 5 7.5 5.67 9 6.5 9zm7 0c.83 0 1.5-.67 1.5-1.5S14.33 6 13.5 6 12 6.67 12 7.5s.67 1.5 1.5 1.5zm-3.5 5.5c2.33 0 4.31-1.46 5.11-3.5H4.89c.8 2.04 2.78 3.5 5.11 3.5z" />
  </svg>
);

const SliderFrownIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 14.5a6.5 6.5 0 110-13 6.5 6.5 0 010 13zm-2.5-8a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2zm-4.7 5.7a.75.75 0 011.04-.22 3.5 3.5 0 004.32 0 .75.75 0 01.82 1.26 5 5 0 01-6.18 0 .75.75 0 010-1.04z" />
  </svg>
);

const SliderSmileIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 14.5a6.5 6.5 0 110-13 6.5 6.5 0 010 13zm-2.5-8a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2zm-2.8 4.7a3.5 3.5 0 004.32 0 .75.75 0 01.96 1.16 5 5 0 01-6.18 0 .75.75 0 11.9-1.16z" />
  </svg>
);

export function LibraryShowcase() {
  const [skeletonLoading, setSkeletonLoading] = React.useState<boolean>(true);
  const [narrowContainer, setNarrowContainer] = React.useState<boolean>(false);

  // State cho kiểm thử tương tác InputNumber
  const [inputNumVal, setInputNumVal] = React.useState<number | null>(3);
  const [inputNumChanges, setInputNumChanges] = React.useState<number>(0);

  // State cho kiểm thử tương tác Segmented
  const [segmentedVal, setSegmentedVal] = React.useState<string | number>('Ngày');
  const [segmentedChanges, setSegmentedChanges] = React.useState<number>(0);
  const [segmentedOptDisabledVal, setSegmentedOptDisabledVal] = React.useState<string | number>('Ngày');
  const [segmentedOptDisabledCount, setSegmentedOptDisabledCount] = React.useState<number>(0);

  // State cho kiểm thử InputNumber disabled & readOnly callbacks (phải luôn giữ 0)
  const [numDisabledChanges, setNumDisabledChanges] = React.useState<number>(0);
  const [numReadOnlyChanges, setNumReadOnlyChanges] = React.useState<number>(0);

  // State cho kiểm thử tương tác Collapse (Figma 4085:10231)
  const [collapseActiveKey, setCollapseActiveKey] = React.useState<string | number | (string | number)[]>(['p1']);
  const [collapseCallbackCount, setCollapseCallbackCount] = React.useState<number>(0);
  const [collapseAccordionKey, setCollapseAccordionKey] = React.useState<string | number | (string | number)[]>('acc-1');

  // State cho kiểm thử tương tác Drawer (Figma 4085:10460)
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);
  const [drawerPlacement, setDrawerPlacement] = React.useState<'right' | 'left' | 'top' | 'bottom'>('right');
  const [drawerCloseCount, setDrawerCloseCount] = React.useState<number>(0);
  const [drawerConfirmCount, setDrawerConfirmCount] = React.useState<number>(0);
  const [drawerDestroyOnClose, setDrawerDestroyOnClose] = React.useState<boolean>(true);
  const [mountDrawerTest, setMountDrawerTest] = React.useState<boolean>(true);

  // State cho kiểm thử tương tác Steps (Figma 4085:11552)
  const [stepsCurrent, setStepsCurrent] = React.useState<number>(1);
  const [stepsCallbackCount, setStepsCallbackCount] = React.useState<number>(0);

  // State cho kiểm thử Result (Figma 4085:10956)
  const [resultStatus, setResultStatus] = React.useState<'success' | 'error' | 'warning' | 'info'>('success');
  const [resultActionCount, setResultActionCount] = React.useState<number>(0);

  // State cho kiểm thử Tag closable
  const [closableTagVisible, setClosableTagVisible] = React.useState<boolean>(true);
  const [tagCloseCount, setTagCloseCount] = React.useState<number>(0);

  // State cho kiểm thử Avatar image fallback
  const [avatarImgSrc, setAvatarImgSrc] = React.useState<string>(
    'https://invalid-domain-error-probe.test/broken-avatar.png'
  );
  const [avatarFallbackTriggered, setAvatarFallbackTriggered] = React.useState<boolean>(false);

  // State cho kiểm thử Rate (Figma 4085:10876, 24 variants)
  const [rateVal, setRateVal] = React.useState<number>(3.5);
  const [rateHoverVal, setRateHoverVal] = React.useState<number | null>(null);
  const [rateChangeCount, setRateChangeCount] = React.useState<number>(0);
  const [rateDisabled, setRateDisabled] = React.useState<boolean>(false);
  const [rateReadOnly, setRateReadOnly] = React.useState<boolean>(false);

  // State cho kiểm thử Slider (Figma 4085:11223, 24 variants)
  const [sliderSingleVal, setSliderSingleVal] = React.useState<number>(30);
  const [sliderSingleChanges, setSliderSingleChanges] = React.useState<number>(0);
  const [sliderRangeVal, setSliderRangeVal] = React.useState<[number, number]>([20, 70]);
  const [sliderRangeChanges, setSliderRangeChanges] = React.useState<number>(0);
  const [sliderDecimalVal, setSliderDecimalVal] = React.useState<number>(1.5);
  const [sliderDecimalChanges, setSliderDecimalChanges] = React.useState<number>(0);

  // State cho kiểm thử Upload (Figma 4085:11741, 16 variants)
  const [uploadFileList, setUploadFileList] = React.useState<UploadFile[]>([
    { uid: 'mock-1', name: 've-may-bay-ha-noi-da-nang.pdf', size: 245000, status: 'done' },
    { uid: 'mock-2', name: 'hoa-don-dien-tu-AD26HN.pdf', size: 1280000, status: 'done' },
  ]);
  const [uploadChanges, setUploadChanges] = React.useState<number>(0);
  const [uploadLastRemoved, setUploadLastRemoved] = React.useState<string>('');
  const [maxCountTestFileList, setMaxCountTestFileList] = React.useState<UploadFile[]>([
    { uid: 'mc-1', name: 'ho-so-goc-01.pdf', size: 102400, status: 'done' },
    { uid: 'mc-2', name: 'ho-so-goc-02.pdf', size: 204800, status: 'done' },
  ]);
  const [urlTestFileList, setUrlTestFileList] = React.useState<UploadFile[]>([
    {
      uid: 'ext-url-1',
      name: 'anh-ngoai-khong-revoke.png',
      size: 512000,
      status: 'done',
      thumbUrl: 'https://example.com/external-photo.png',
    },
  ]);
  const [mountUrlTestUpload, setMountUrlTestUpload] = React.useState<boolean>(true);

  // State cho kiểm thử Notification (Figma 4085:10767, 2 variants)
  const [noticeLastAction, setNoticeLastAction] = React.useState<string>('');
  const [noticeCloseCount, setNoticeCloseCount] = React.useState<number>(0);

  React.useEffect(() => {
    (window as any).notification = notification;
  }, []);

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
        fontFamily: "'Airdata UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif",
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
                Thư viện Thành phần Nền tảng, Trình diễn & Điều khiển (Expansion v1)
              </h1>
              <Badge variant="brand" appearance="subtle" size="sm">
                42 Component Families Hoàn Tất
              </Badge>
            </div>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748B', maxWidth: '850px', lineHeight: 1.5 }}>
              Trình diễn toàn diện 42 component families theo đặc tả Figma native audit: bao gồm 20 core controls, 16 expansion components (<strong>Card</strong>, <strong>Divider</strong>, <strong>Empty</strong>, <strong>Skeleton</strong>, <strong>Descriptions</strong>, <strong>Statistic</strong>, <strong>List</strong>, <strong>Timeline</strong>, <strong>Avatar</strong>, <strong>Tag</strong>, <strong>Segmented</strong>, <strong>InputNumber</strong>, <strong>Collapse</strong>, <strong>Drawer</strong>, <strong>Steps</strong>, <strong>Result</strong>) cùng 4 components hoàn thiện cuối (<strong>Rate</strong> 4085:10876, <strong>Slider</strong> 4085:11223, <strong>Upload</strong> 4085:11741, <strong>Notification</strong> 4085:10767). Hỗ trợ tiếng Việt, nội dung dài, đầy đủ biến thể và container hẹp (340px).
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

      {/* ========================================================================= */}
      {/* SECTION 5: DESCRIPTIONS COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-descriptions-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              5. Bảng mô tả chi tiết — Descriptions (Figma 4085:10398, 2 variants)
            </h2>
            <Badge variant="success" size="sm">Đã đối chiếu 2v</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ cấu trúc ngữ nghĩa key/value với thẻ dl/dt/dd, bố cục ngang (horizontal) và dọc (vertical), kích thước medium/small, viền bao (bordered) và khả năng gộp ô (span) với văn bản tiếng Việt dài không bị tràn.
          </p>
        </div>

        {/* 5A: Bordered Horizontal Layout (Medium) */}
        <div>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Bố cục Ngang có viền — Horizontal Bordered (Medium, 3 cột):
          </div>
          <Descriptions
            id="descriptions-bordered-horizontal"
            title="Chi tiết đặt chỗ chuyến bay VN216"
            extra={<Button id="btn-desc-edit" variant="subtle" size="sm">Chỉnh sửa</Button>}
            bordered={true}
            size="medium"
            column={3}
          >
            <Descriptions.Item label="Sản phẩm">Chuyến bay VN216</Descriptions.Item>
            <Descriptions.Item label="Thanh toán">Prepaid</Descriptions.Item>
            <Descriptions.Item label="Xuất vé tự động">
              <Badge variant="brand" size="sm">YES</Badge>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">2018-04-24 18:00:00</Descriptions.Item>
            <Descriptions.Item label="Khởi hành">2018-04-24 20:30:00</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Badge variant="success" size="sm">Đã xác nhận</Badge>
            </Descriptions.Item>
            <Descriptions.Item label="Tổng tiền">$80.00</Descriptions.Item>
            <Descriptions.Item label="Giảm giá">$20.00</Descriptions.Item>
            <Descriptions.Item label="Hóa đơn">$60.00</Descriptions.Item>
            <Descriptions.Item label="Config Info" span={3}>
              <div style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                Data disk type: MongoDB{'\n'}
                Database version: 3.4{'\n'}
                Package: dds.mongo.mid{'\n'}
                Storage space: 10 GB{'\n'}
                Replication factor: 3{'\n'}
                Region: East China 1
              </div>
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* 5B: Bordered Vertical Layout (Small) */}
        <div style={{ marginTop: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Bố cục Dọc có viền — Vertical Bordered (Small, 3 cột):
          </div>
          <Descriptions
            id="descriptions-bordered-vertical-sm"
            title="Thông số kỹ thuật đội tàu bay (Dọc, Size nhỏ)"
            bordered={true}
            layout="vertical"
            size="small"
            column={3}
          >
            <Descriptions.Item label="Dòng máy bay">Airbus A350-900 XWB</Descriptions.Item>
            <Descriptions.Item label="Số đăng bạ">VN-A898</Descriptions.Item>
            <Descriptions.Item label="Cấu hình ghế">305 ghế (29 Thương gia / 45 Phổ thông đặc biệt / 231 Phổ thông)</Descriptions.Item>
            <Descriptions.Item label="Tầm bay tối đa">15.000 km</Descriptions.Item>
            <Descriptions.Item label="Tốc độ hành trình">Mach 0.85 (903 km/h)</Descriptions.Item>
            <Descriptions.Item label="Tiêu chuẩn an toàn">
              <Badge variant="success" appearance="subtle" size="sm">Đạt chuẩn FAA & EASA</Badge>
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* 5C: Non-bordered Horizontal with Colon */}
        <div style={{ marginTop: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Bố cục Ngang không viền — Non-Bordered with Colons:
          </div>
          <Descriptions
            id="descriptions-non-bordered"
            title="Tóm tắt thông tin hành khách"
            bordered={false}
            layout="horizontal"
            column={2}
          >
            <Descriptions.Item label="Họ và tên hành khách">Nguyễn Văn An</Descriptions.Item>
            <Descriptions.Item label="Số giấy tờ tùy thân">001093004829</Descriptions.Item>
            <Descriptions.Item label="Số thẻ Hội viên Bông Sen Vàng">GL-849204910 (Hạng Vàng)</Descriptions.Item>
            <Descriptions.Item label="Yêu cầu suất ăn">Suất ăn chay kiểu Á (AVML)</Descriptions.Item>
          </Descriptions>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: STATISTIC COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-statistic-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              6. Chỉ số thống kê — Statistic (Figma 4085:11309, 6 variants)
            </h2>
            <Badge variant="success" size="sm">Đã đối chiếu 6v</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ đầy đủ biến thể tiền tố, hậu tố, hiển thị số 0 chính xác, số âm, định dạng tiền tệ Việt Nam (₫/VNĐ), xu hướng tăng/giảm (trend indicator) và tích hợp nút thao tác.
          </p>
        </div>

        {/* Grid of Statistics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: narrowContainer ? '340px' : 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Stat 1: Revenue with VND currency prefix & suffix */}
          <div
            id="stat-box-revenue"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-revenue"
              title="Tổng doanh thu vé hôm nay"
              value={112893000}
              prefix="₫"
              suffix="VNĐ"
              trend="up"
              trendValue="+14.5%"
              trendLabel="so với hôm qua"
            />
          </div>

          {/* Stat 2: Zero value test */}
          <div
            id="stat-box-zero"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-zero"
              title="Vé hủy chờ hoàn phí"
              value={0}
              suffix="vé"
              trend="down"
              trendValue="0.0%"
              trendLabel="không có giao dịch trễ"
            />
          </div>

          {/* Stat 3: Negative value test */}
          <div
            id="stat-box-negative"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-negative"
              title="Chênh lệch hoàn vé & đối soát"
              value={-15250000}
              prefix="₫"
              suffix="VNĐ"
              trend="down"
              trendValue="-8.2%"
              trendLabel="chi hoàn vượt mức"
            />
          </div>

          {/* Stat 4: Occupancy Rate with Percentage suffix */}
          <div
            id="stat-box-occupancy"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-occupancy"
              title="Tỷ lệ lấp đầy ghế bình quân"
              value={87.4}
              precision={1}
              suffix="%"
              trend="up"
              trendValue="+3.2%"
              trendLabel="so với tuần trước"
            />
          </div>

          {/* Stat 5: Agent Balance CNY with Recharge Action Button (Figma sample) */}
          <div
            id="stat-box-cny"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-cny"
              title="Account Balance (CNY)"
              value="112,893.00"
              prefix="¥"
              trend="up"
              trendValue="70.5%"
              trendLabel="trend title"
              extra={<Button id="btn-stat-recharge" size="sm" variant="primary">Recharge</Button>}
            />
          </div>

          {/* Stat 6: Loading State */}
          <div
            id="stat-box-loading"
            style={{
              padding: '16px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Statistic
              id="stat-loading"
              title="Đang đồng bộ chỉ số trực tuyến..."
              loading={true}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 7: LIST COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-list-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              7. Danh sách thông tin — List (Figma 4085:10729, 6 variants)
            </h2>
            <Badge variant="success" size="sm">Đã đối chiếu 6v</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ 3 kích thước (small, medium, large), Header, Footer, nút 'Xem thêm' (Load More), chia ngăn (split), thẻ thông tin Meta (Avatar, Title, Description), thao tác item và trạng thái trống (Empty).
          </p>
        </div>

        {/* 7A: Large Flight List with Header & Load More (Figma sample) */}
        <div>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Danh sách chuyến bay cỡ lớn có Header & Nút Xem thêm (Large Size):
          </div>
          <List
            id="list-flights-large"
            size="large"
            bordered={true}
            header="Danh sách chuyến bay"
            loadMore={
              <div style={{ textAlign: 'center' }}>
                <Button id="btn-list-loadmore" variant="subtle" size="sm">
                  Xem thêm
                </Button>
              </div>
            }
          >
            <List.Item
              id="list-item-flight-1"
              actions={[
                <Button key="a1" variant="subtle" size="sm">Chi tiết</Button>,
                <Button key="a2" variant="secondary" size="sm">Đặt vé</Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: '#E8F5E5', color: '#16610E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                    VN
                  </div>
                }
                title="VN216 · Hà Nội → TP.HCM"
                description="Khởi hành: 08:30 · Đến: 10:45 · Boeing 787-9 Dreamliner · Cửa 15"
              />
            </List.Item>

            <List.Item
              id="list-item-flight-2"
              actions={[
                <Button key="a1" variant="subtle" size="sm">Chi tiết</Button>,
                <Button key="a2" variant="secondary" size="sm">Đặt vé</Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                    VJ
                  </div>
                }
                title="VJ503 · Hà Nội → Đà Nẵng"
                description="Khởi hành: 09:15 · Đến: 10:35 · Airbus A321 · Cửa 08"
              />
            </List.Item>

            <List.Item
              id="list-item-flight-3"
              actions={[
                <Button key="a1" variant="subtle" size="sm">Chi tiết</Button>,
                <Button key="a2" variant="secondary" size="sm">Đặt vé</Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                    QH
                  </div>
                }
                title="QH203 · Hà Nội → Phú Quốc"
                description="Khởi hành: 10:00 · Đến: 12:10 · Embraer E190 · Cửa 03"
              />
            </List.Item>

            <List.Item
              id="list-item-flight-4"
              actions={[
                <Button key="a1" variant="subtle" size="sm">Chi tiết</Button>,
                <Button key="a2" variant="secondary" size="sm">Đặt vé</Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: '#E8F5E5', color: '#16610E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                    VN
                  </div>
                }
                title="VN725 · TP.HCM → Cam Ranh"
                description="Khởi hành: 11:20 · Đến: 12:25 · Airbus A320 · Cửa 02"
              />
            </List.Item>

            <List.Item
              id="list-item-flight-5"
              actions={[
                <Button key="a1" variant="subtle" size="sm">Chi tiết</Button>,
                <Button key="a2" variant="secondary" size="sm">Đặt vé</Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '36px', height: '36px', borderRadius: '4px', backgroundColor: '#E8F5E5', color: '#16610E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                    VN
                  </div>
                }
                title="VN155 · Hà Nội → Đà Lạt"
                description="Khởi hành: 13:45 · Đến: 15:35 · Airbus A321 · Cửa 10"
              />
            </List.Item>
          </List>
        </div>

        {/* 7B: Empty State in List */}
        <div style={{ marginTop: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
            Danh sách rỗng không có dữ liệu (Empty State):
          </div>
          <List
            id="list-empty-state"
            bordered={true}
            size="medium"
            header="Danh sách chuyến bay bị hủy chuyến"
            dataSource={[]}
            renderItem={() => null}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 8: TIMELINE COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-timeline-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              8. Dòng thời gian tiến trình — Timeline (Figma 4085:11680, 3 variants)
            </h2>
            <Badge variant="success" size="sm">Đã đối chiếu 3v</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ stem line liên tục, marker node tùy biến, 3 chế độ (left, right, alternate), và truyền tải trạng thái bằng nhãn văn bản + icon thay vì chỉ dựa vào màu sắc (WCAG Accessibility).
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: narrowContainer ? '340px' : 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '24px',
          }}
        >
          {/* 8A: Mode Left (Figma Flight Booking Lifecycle) */}
          <div
            style={{
              padding: '20px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '16px' }}>
              Tiến trình đặt chỗ (Mode Left, Figma Text Events):
            </div>
            <Timeline
              id="timeline-demo-left"
              mode="left"
              pending="Hành khách làm thủ tục tại sân bay · Dự kiến 10:15"
            >
              <Timeline.Item
                color="success"
                status="completed"
                label="08:30 · 14/11/2026"
              >
                Đã tạo đặt chỗ · 08:30
              </Timeline.Item>
              <Timeline.Item
                color="success"
                status="completed"
                label="08:35 · 14/11/2026"
              >
                Đã xác nhận · 08:35
              </Timeline.Item>
              <Timeline.Item
                color="success"
                status="completed"
                label="08:40 · 14/11/2026"
              >
                Đã thanh toán · 08:40
              </Timeline.Item>
              <Timeline.Item
                color="primary"
                status="in-progress"
                label="08:45 · 14/11/2026"
              >
                Chờ xuất vé · 08:45
              </Timeline.Item>
            </Timeline>
          </div>

          {/* 8B: Mode Alternate */}
          <div
            style={{
              padding: '20px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '16px' }}>
              Chu trình chuẩn bị bay (Mode Alternate, Xen kẽ hai bên):
            </div>
            <Timeline
              id="timeline-demo-alternate"
              mode="alternate"
            >
              <Timeline.Item
                color="success"
                status="completed"
                label="07:00"
              >
                Kiểm tra kỹ thuật tàu bay
              </Timeline.Item>
              <Timeline.Item
                color="success"
                status="completed"
                label="07:30"
              >
                Nạp nhiên liệu & suất ăn
              </Timeline.Item>
              <Timeline.Item
                color="success"
                status="completed"
                label="08:00"
              >
                Tổ bay nhận bàn giao
              </Timeline.Item>
              <Timeline.Item
                color="primary"
                status="in-progress"
                label="08:15"
              >
                Bắt đầu đón khách Cửa 15
              </Timeline.Item>
              <Timeline.Item
                color="gray"
                status="pending"
                label="08:40"
              >
                Đóng cửa máy bay
              </Timeline.Item>
            </Timeline>
          </div>

          {/* 8C: Mode Right & Warning/Failed States */}
          <div
            style={{
              padding: '20px',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginBottom: '16px' }}>
              Cảnh báo & Xử lý sự cố (Mode Right, Non-color Status):
            </div>
            <Timeline
              id="timeline-demo-right"
              mode="right"
            >
              <Timeline.Item
                color="success"
                status="completed"
                label="09:00"
              >
                Khởi tạo yêu cầu hoàn vé
              </Timeline.Item>
              <Timeline.Item
                color="warning"
                status="warning"
                label="09:10"
              >
                Tài khoản ngân hàng đại lý thiếu số dư
              </Timeline.Item>
              <Timeline.Item
                color="error"
                status="failed"
                label="09:20"
              >
                Giao dịch ngân hàng gián đoạn, cần đối soát thủ công
              </Timeline.Item>
            </Timeline>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 9: AVATAR COMPONENT SHOWCASE (Figma 4085:9910) */}
      {/* ========================================================================= */}
      <section
        id="section-avatar-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              9. Ảnh đại diện & Huy hiệu — Avatar (Figma 4085:9910, 6 variants)
            </h2>
            <Badge variant="brand" size="sm">Figma 1:1</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ đầy đủ các kích thước (small 24px, medium 32px, large 40px, custom 64px), hình dạng tròn / vuông bo góc, chữ viết tắt tiếng Việt, huy hiệu (dot / numeric), và cơ chế tự động phục hồi khi ảnh tải lỗi.
          </p>
        </div>

        {/* Row 1: Sizes & Shapes */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Kích thước & Hình dạng (small 24px, medium 32px, large 40px, custom 64px; circle / square):
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Avatar id="avatar-size-sm" size="small" shape="circle" alt="Cơ trưởng An" initials="AN" />
            <Avatar id="avatar-size-md" size="medium" shape="circle" alt="Tiếp viên Bình" initials="TB" />
            <Avatar id="avatar-size-lg" size="large" shape="circle" alt="Điều hành Cường" initials="ĐC" />
            <Avatar id="avatar-size-custom" size={64} shape="circle" alt="Tổng giám đốc" initials="CEO" />
            <Divider type="vertical" style={{ height: '32px' }} />
            <Avatar id="avatar-shape-square-sm" size="small" shape="square" alt="Kỹ thuật viên" initials="KT" />
            <Avatar id="avatar-shape-square-md" size="medium" shape="square" alt="Nhân viên mặt đất" initials="MĐ" />
            <Avatar id="avatar-shape-square-lg" size="large" shape="square" alt="Kiểm soát viên" initials="KS" />
            <Avatar id="avatar-shape-square-custom" size={64} shape="square" alt="Trạm trưởng" initials="TT" />
          </div>
        </div>

        {/* Row 2: Vietnamese Initials & Text Avatar Styling */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Chữ viết tắt họ tên tiếng Việt (Tông màu đào/cam Figma 4085:9910):
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Avatar id="avatar-vn-1" size="medium" alt="Nguyễn Văn An">Nguyễn Văn An</Avatar>
            <Avatar id="avatar-vn-2" size="medium" alt="Trần Thị Bình">Trần Thị Bình</Avatar>
            <Avatar id="avatar-vn-3" size="medium" alt="Đặng Quang Dũng">Đặng Quang Dũng</Avatar>
            <Avatar id="avatar-vn-4" size="medium" alt="Vũ Đình Trọng">Vũ Đình Trọng</Avatar>
            <Avatar id="avatar-vn-5" size="medium" alt="Lê Hoàng Yến">Lê Hoàng Yến</Avatar>
          </div>
        </div>

        {/* Row 3: Badges (Dot & Numeric Count) */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Huy hiệu trạng thái (Badge: dot, numeric đếm thông báo, 99+ overflow):
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <Avatar id="avatar-badge-none" size="medium" badge="none" initials="AD" alt="Không huy hiệu" />
            <Avatar id="avatar-badge-dot" size="medium" badge="dot" initials="ON" alt="Trạng thái trực tuyến" />
            <Avatar id="avatar-badge-num-small" size="medium" badge="numeric" count={5} initials="TB" alt="5 thông báo mới" />
            <Avatar id="avatar-badge-num-99" size="medium" badge="numeric" count={99} initials="VN" alt="99 thông báo" />
            <Avatar id="avatar-badge-num-overflow" size="medium" badge="numeric" count={128} initials="VN" alt="128 thông báo (hiển thị 99+)" />
          </div>
        </div>

        {/* Row 4: Image Error Fallback Test */}
        <div style={{ backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
              Kiểm thử tự động phục hồi khi ảnh tải lỗi (Image Error Recovery):
            </div>
            <Button
              id="btn-trigger-avatar-error"
              size="sm"
              variant="secondary"
              onClick={() => {
                setAvatarFallbackTriggered(true);
                setAvatarImgSrc('https://probe-nonexistent-domain-404.test/error-' + Date.now() + '.png');
              }}
            >
              Mô phỏng ảnh lỗi (Broken Image)
            </Button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Avatar
              id="avatar-image-fallback"
              size="large"
              src={avatarImgSrc}
              alt="Avatar kiểm thử lỗi"
              initials="FB"
              onError={() => {
                setAvatarFallbackTriggered(true);
              }}
            >
              FB
            </Avatar>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {avatarFallbackTriggered ? (
                <span style={{ color: '#16610E', fontWeight: 600 }}>
                  ✓ Đã kích hoạt callback onError & hiển thị fallback initials "FB" thành công.
                </span>
              ) : (
                <span>Ảnh đang tải hoặc sẽ tự động chuyển sang fallback initials nếu URL không tải được.</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 10: TAG COMPONENT SHOWCASE (Figma 4085:11581) */}
      {/* ========================================================================= */}
      <section
        id="section-tag-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              10. Thẻ trạng thái & Phân loại — Tag (Figma 4085:11581, 24 variants)
            </h2>
            <Badge variant="brand" size="sm">Figma 1:1</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Chuẩn xác 6 màu Ant theo artifact native Figma: magenta, volcano, red, orange, gold, lime. Hỗ trợ nút đóng có accessible name, bàn phím (Enter/Space), focus chuyển tiếp và vô hiệu hóa.
          </p>
        </div>

        {/* Row 1: 6 Exact Colors */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            6 bảng màu chuẩn xác theo Figma 4085:11581:
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <Tag id="tag-magenta" color="magenta">magenta · Vé khuyến mại</Tag>
            <Tag id="tag-volcano" color="volcano">volcano · Chuyến bay đêm</Tag>
            <Tag id="tag-red" color="red">red · Đã hủy vé</Tag>
            <Tag id="tag-orange" color="orange">orange · Chờ xác nhận</Tag>
            <Tag id="tag-gold" color="gold">gold · Hạng thương gia VIP</Tag>
            <Tag id="tag-lime" color="lime">lime · Đã hoàn tất đối soát</Tag>
          </div>
        </div>

        {/* Row 2: Closable Tags with Keyboard & Mouse dismissal */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
              Thẻ cho phép đóng (Closable Tag — hỗ trợ chuột & phím Enter/Space, focus chuyển tiếp an toàn):
            </div>
            <Button
              id="btn-reset-tags"
              size="sm"
              variant="secondary"
              onClick={() => {
                setClosableTagVisible(true);
              }}
            >
              Khôi phục thẻ đã đóng
            </Button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <Tag
              id="tag-closable-interactive"
              color="volcano"
              closable={true}
              visible={closableTagVisible}
              closeAriaLabel="Đóng thẻ chuyến bay đêm"
              onClose={() => {
                setClosableTagVisible(false);
                setTagCloseCount(prev => prev + 1);
              }}
            >
              Hà Nội · Sài Gòn (Đóng được)
            </Tag>
            <Tag id="tag-closable-2" color="magenta" closable={true} closeAriaLabel="Đóng thẻ ưu đãi hè">
              Ưu đãi hè 2026
            </Tag>
            <Tag id="tag-closable-3" color="orange" closable={true} closeAriaLabel="Đóng thẻ hành lý xách tay">
              Hành lý thêm 15kg
            </Tag>
            <span id="tag-close-counter" style={{ fontSize: '12px', color: '#64748B', marginLeft: '8px' }}>
              Số lần đóng thẻ: <strong>{tagCloseCount}</strong>
            </span>
          </div>
        </div>

        {/* Row 3: Disabled State */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Trạng thái vô hiệu hóa (Disabled Tag):
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <Tag id="tag-disabled-1" color="red" disabled={true}>
              Khóa chỉnh sửa (Disabled)
            </Tag>
            <Tag id="tag-disabled-2" color="gold" closable={true} disabled={true}>
              Thẻ khóa nút đóng
            </Tag>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 11: SEGMENTED COMPONENT SHOWCASE (Figma 4085:11074) */}
      {/* ========================================================================= */}
      <section
        id="section-segmented-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              11. Thanh chọn phân đoạn — Segmented (Figma 4085:11074, 24 variants)
            </h2>
            <Badge variant="brand" size="sm">Figma 1:1</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Thành phần độc lập (không dùng Tabs giả lập), chuẩn semantic radiogroup/radio, hỗ trợ phím mũi tên chuyển mục, 3 kích cỡ (small 26px, medium 32px, large 40px), chỉ kích hoạt callback khi giá trị thực sự đổi.
          </p>
        </div>

        {/* Row 1: Sizes */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Kích thước (small 26px, medium 32px, large 40px):
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Segmented
              id="segmented-size-sm"
              size="small"
              defaultValue="Ngày"
              options={['Ngày', 'Tuần', 'Tháng', 'Quý', 'Năm']}
            />
            <Segmented
              id="segmented-size-md"
              size="medium"
              defaultValue="Tuần"
              options={['Ngày', 'Tuần', 'Tháng', 'Quý', 'Năm']}
            />
            <Segmented
              id="segmented-size-lg"
              size="large"
              defaultValue="Tháng"
              options={['Ngày', 'Tuần', 'Tháng', 'Quý', 'Năm']}
            />
          </div>
        </div>

        {/* Row 2: Controlled State with Verification */}
        <div style={{ backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
              Chế độ Controlled & Kiểm chứng Callback duy nhất khi giá trị thực sự thay đổi:
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                id="btn-set-segmented-quy"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSegmentedVal('Quý');
                }}
              >
                Chọn "Quý" từ bên ngoài
              </Button>
              <Button
                id="btn-set-segmented-nam"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSegmentedVal('Năm');
                }}
              >
                Chọn "Năm" từ bên ngoài
              </Button>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Segmented
              id="segmented-controlled"
              value={segmentedVal}
              onChange={(newVal) => {
                setSegmentedVal(newVal);
                setSegmentedChanges(prev => prev + 1);
              }}
              options={['Ngày', 'Tuần', 'Tháng', 'Quý', 'Năm']}
            />
            <div style={{ fontSize: '13px', color: '#475569' }}>
              Giá trị đang chọn: <strong id="segmented-current-value">{String(segmentedVal)}</strong> · Số lần phát callback: <strong id="segmented-callback-count">{segmentedChanges}</strong>
            </div>
          </div>
        </div>

        {/* Row 3: Disabled Options & Disabled Group */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Vô hiệu hóa từng lựa chọn & Vô hiệu hóa toàn bộ nhóm:
          </div>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Khóa mục "Quý" và "Năm":</div>
              <Segmented
                id="segmented-option-disabled"
                value={segmentedOptDisabledVal}
                onChange={(val) => {
                  setSegmentedOptDisabledVal(val);
                  setSegmentedOptDisabledCount(c => c + 1);
                }}
                options={[
                  { label: 'Ngày', value: 'Ngày' },
                  { label: 'Tuần', value: 'Tuần' },
                  { label: 'Tháng', value: 'Tháng' },
                  { label: 'Quý (Khóa)', value: 'Quý', disabled: true },
                  { label: 'Năm (Khóa)', value: 'Năm', disabled: true },
                ]}
              />
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                Đang chọn: <strong id="segmented-opt-disabled-val">{String(segmentedOptDisabledVal)}</strong> · Callback: <strong id="segmented-opt-disabled-count">{segmentedOptDisabledCount}</strong>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Khóa toàn bộ nhóm (Group Disabled):</div>
              <Segmented
                id="segmented-group-disabled"
                disabled={true}
                defaultValue="Tháng"
                options={['Ngày', 'Tuần', 'Tháng', 'Quý', 'Năm']}
              />
            </div>
          </div>
        </div>

        {/* Row 4: Block Mode */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Trải rộng 100% chiều ngang (Block Mode):
          </div>
          <Segmented
            id="segmented-block"
            block={true}
            defaultValue="Chuyến bay"
            options={['Chuyến bay', 'Doanh thu vé', 'Báo cáo hoàn vé', 'Quản trị hệ thống']}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 12: INPUTNUMBER COMPONENT SHOWCASE (Figma 4085:10587) */}
      {/* ========================================================================= */}
      <section
        id="section-inputnumber-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              12. Ô nhập giá trị số — InputNumber (Figma 4085:10587, 24 variants)
            </h2>
            <Badge variant="brand" size="sm">Figma 1:1</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ đầy đủ số âm, số 0, rỗng, bước nhảy số thập phân (không sai số tích lũy), giới hạn min/max, nút tăng/giảm (Up/Down), addon & prefix/suffix, và cơ chế gõ tạm thời không phá thao tác người dùng.
          </p>
        </div>

        {/* Row 1: Sizes & Addons */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            3 kích thước (small 24px, medium 32px, large 40px) kèm tiền tố/hậu tố:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Small (24px) + Suffix:</div>
              <InputNumber
                id="input-number-size-sm"
                size="small"
                defaultValue={5}
                suffix="vé"
                min={1}
                max={20}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Medium (32px) + Prefix:</div>
              <InputNumber
                id="input-number-size-md"
                size="medium"
                defaultValue={120}
                prefix="₫"
                step={10}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Large (40px) + Addon ngoài:</div>
              <InputNumber
                id="input-number-size-lg"
                size="large"
                defaultValue={1500}
                addonBefore="+"
                addonAfter="VND"
                step={100}
              />
            </div>
          </div>
        </div>

        {/* Row 2: Decimal & Step */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Số thập phân & Tăng giảm bước nhảy nhỏ (Tránh lỗi 0.1 + 0.2 floating-point):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Bước nhảy 0.1 (Precision 1):</div>
              <InputNumber
                id="input-number-decimal-step"
                defaultValue={1.5}
                step={0.1}
                precision={1}
                min={0}
                max={10}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Bước nhảy 0.25 (Precision 2):</div>
              <InputNumber
                id="input-number-decimal-step-2"
                defaultValue={0.75}
                step={0.25}
                precision={2}
                min={-5}
                max={5}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>Khóa giới hạn Min (-10) / Max (50):</div>
              <InputNumber
                id="input-number-min-max"
                defaultValue={0}
                min={-10}
                max={50}
                step={5}
              />
            </div>
          </div>
        </div>

        {/* Row 2B: Precision & Boundary Consistency (Max clamp, Min clamp, Range Conflict) */}
        <div style={{ backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginBottom: '8px' }}>
            Nhất quán Precision & Biên [min, max] (Làm tròn không bao giờ vượt biên; Xử lý xung đột cấu hình):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
                Max clamp: min=0, max=10.4, precision=0 (Làm tròn 10.8 kẹp về 10, không thành 11):
              </div>
              <InputNumber
                id="input-number-precision-max"
                defaultValue={10}
                min={0}
                max={10.4}
                precision={0}
                step={1}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
                Min clamp: min=0.4, max=10, precision=0 (Làm tròn 0.2 kẹp về 1, không thành 0):
              </div>
              <InputNumber
                id="input-number-precision-min"
                defaultValue={1}
                min={0.4}
                max={10}
                precision={0}
                step={1}
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
                Xung đột cấu hình: min=1.02, max=1.08, precision=1 (Kẹp trong khoảng, không ép ra 1.0/1.1):
              </div>
              <InputNumber
                id="input-number-precision-conflict"
                defaultValue={1.05}
                min={1.02}
                max={1.08}
                precision={1}
                step={0.01}
              />
            </div>
          </div>
        </div>

        {/* Row 3: Controlled Interactive Suite */}
        <div style={{ backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
              Kiểm thử tương tác Controlled, Số 0, Số âm, Rỗng & Nhập tạm:
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button
                id="btn-set-num-zero"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setInputNumVal(0);
                }}
              >
                Đặt giá trị 0
              </Button>
              <Button
                id="btn-set-num-neg"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setInputNumVal(-15);
                }}
              >
                Đặt giá trị âm (-15)
              </Button>
              <Button
                id="btn-set-num-null"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setInputNumVal(null);
                }}
              >
                Xóa rỗng (null)
              </Button>
              <Button
                id="btn-set-num-42"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setInputNumVal(42);
                }}
              >
                Đặt giá trị 42
              </Button>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ width: '220px' }}>
              <InputNumber
                id="input-number-controlled"
                value={inputNumVal}
                onChange={(newVal) => {
                  setInputNumVal(newVal);
                  setInputNumChanges(prev => prev + 1);
                }}
                min={-50}
                max={50}
                step={1}
                prefix="#"
              />
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              Giá trị hiện tại: <strong id="input-number-display-val">{inputNumVal === null ? '(rỗng/null)' : inputNumVal}</strong> · Số lần phát callback onChange: <strong id="input-number-callback-count">{inputNumChanges}</strong>
            </div>
          </div>
        </div>

        {/* Row 4: Disabled & ReadOnly */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Trạng thái Vô hiệu hóa (Disabled) & Chỉ đọc (ReadOnly):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div>
              <InputNumber
                id="input-number-disabled"
                defaultValue={999}
                disabled={true}
                addonBefore="Khóa"
                suffix="VND"
                onChange={() => setNumDisabledChanges(c => c + 1)}
              />
            </div>
            <div>
              <InputNumber
                id="input-number-readonly"
                defaultValue={4500}
                readOnly={true}
                prefix="$"
                suffix="USD"
                onChange={() => setNumReadOnlyChanges(c => c + 1)}
              />
            </div>
          </div>
          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
            Disabled callback count: <strong id="input-number-disabled-callback-count">{numDisabledChanges}</strong> · ReadOnly callback count: <strong id="input-number-readonly-callback-count">{numReadOnlyChanges}</strong>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 13: COLLAPSE COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-collapse-showcase"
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
              13. Collapse Component (Figma 4085:10231)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              24 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Bộ điều khiển mở rộng / thu gọn nội dung dạng accordion & đa panel. Header sử dụng button ngữ nghĩa, liên kết aria-expanded & aria-controls, extra action nằm ngoài nút toggle, hỗ trợ chế độ không viền (borderless) và vô hiệu hóa.
          </p>
        </div>

        {/* Row 1: Controlled Multiple Mode */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
              Chế độ có viền & Điều khiển (Controlled Multiple Mode):
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                id="btn-open-collapse-p2"
                size="sm"
                variant="secondary"
                onClick={() => setCollapseActiveKey(['p1', 'p2'])}
              >
                Mở Panel 1 & 2
              </Button>
              <Button
                id="btn-close-collapse-all"
                size="sm"
                variant="secondary"
                onClick={() => setCollapseActiveKey([])}
              >
                Đóng tất cả
              </Button>
            </div>
          </div>
          <Collapse
            id="collapse-controlled"
            activeKey={collapseActiveKey}
            onChange={(keys) => {
              setCollapseActiveKey(keys);
              setCollapseCallbackCount(c => c + 1);
            }}
            items={[
              {
                key: 'p1',
                label: '1. Thông tin chuyến bay & Lộ trình khai thác (VN216 HAN - SGN)',
                extra: <Badge variant="brand" size="sm">Hạng C</Badge>,
                children: (
                  <div>
                    Chuyến bay khởi hành lúc 09:00 từ Sân bay Quốc tế Nội Bài (HAN) và hạ cánh lúc 11:15 tại Sân bay Quốc tế Tân Sơn Nhất (SGN). Tàu bay khai thác: Boeing 787-9 Dreamliner hiện đại.
                  </div>
                ),
              },
              {
                key: 'p2',
                label: '2. Quy định hành lý miễn cước & Tiện ích suất ăn',
                extra: <span style={{ fontSize: '12px', color: '#16610E' }}>Đã xác nhận</span>,
                children: (
                  <div>
                    Mỗi hành khách được mang tối đa 02 kiện hành lý xách tay (tối đa 18kg tổng cộng) và 01 kiện hành lý ký gửi (tối đa 32kg). Suất ăn nóng đặc biệt tiêu chuẩn hạng Thương gia kèm đồ uống hảo hạng.
                  </div>
                ),
              },
              {
                key: 'p3',
                label: '3. Điều kiện hoàn hủy vé đặc biệt (Mục bị vô hiệu hóa)',
                disabled: true,
                children: (
                  <div>
                    Vé không được phép chuyển nhượng hoặc hoàn tiền sau giờ khởi hành theo chính sách quy định.
                  </div>
                ),
              },
            ]}
          />
          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '8px' }}>
            Panel đang mở: <strong id="collapse-active-keys">{Array.isArray(collapseActiveKey) ? collapseActiveKey.join(',') : String(collapseActiveKey)}</strong> · Số lần phát callback onChange: <strong id="collapse-callback-count">{collapseCallbackCount}</strong>
          </div>
        </div>

        {/* Row 2: Accordion Mode & Borderless */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Chế độ Accordion (Chỉ mở 1 mục tại một thời điểm):
            </div>
            <Collapse
              id="collapse-accordion"
              accordion={true}
              activeKey={collapseAccordionKey}
              onChange={(key) => setCollapseAccordionKey(key)}
              items={[
                {
                  key: 'acc-1',
                  label: 'Thủ tục Check-in trực tuyến',
                  children: 'Hành khách có thể tự làm thủ tục trực tuyến qua website hoặc ứng dụng di động từ 24 tiếng trước giờ bay.',
                },
                {
                  key: 'acc-2',
                  label: 'Dịch vụ chọn trước chỗ ngồi',
                  children: 'Chọn chỗ ngồi ưng ý cạnh cửa sổ hoặc lối đi trước chuyến bay hoàn toàn miễn phí đối với hội viên Bông Sen Vàng.',
                },
              ]}
            />
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Chế độ Không viền (Borderless Collapse):
            </div>
            <Collapse
              id="collapse-borderless"
              borderless={true}
              defaultActiveKey={['b1']}
              items={[
                {
                  key: 'b1',
                  label: 'Hỗ trợ khách hàng 24/7',
                  children: 'Tổng đài chăm sóc khách hàng Airdata hoạt động liên tục 24/7 giải đáp mọi thắc mắc hành trình.',
                },
                {
                  key: 'b2',
                  label: 'Chính sách hoàn tiền nhanh',
                  children: 'Thời gian xử lý giao dịch hoàn vé qua cổng thanh toán nội địa từ 3 đến 5 ngày làm việc.',
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 14: DRAWER COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-drawer-showcase"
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
              14. Drawer Component (Figma 4085:10460)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              2 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Ngăn kéo trượt ra từ mép màn hình, tái sử dụng cơ chế portal, bẫy tiêu điểm (focus trap), khóa cuộn trang (scroll lock) và thoát bằng phím Escape, trả focus về trigger khi đóng.
          </p>
        </div>

        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Kích hoạt Drawer theo các hướng trượt (Placements):
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button
              id="btn-open-drawer-right"
              variant="primary"
              onClick={() => {
                setDrawerPlacement('right');
                setDrawerOpen(true);
              }}
            >
              Mở Drawer Phải (Right)
            </Button>
            <Button
              id="btn-open-drawer-left"
              variant="secondary"
              onClick={() => {
                setDrawerPlacement('left');
                setDrawerOpen(true);
              }}
            >
              Mở Drawer Trái (Left)
            </Button>
            <Button
              id="btn-open-drawer-top"
              variant="secondary"
              onClick={() => {
                setDrawerPlacement('top');
                setDrawerOpen(true);
              }}
            >
              Mở Drawer Trên (Top)
            </Button>
            <Button
              id="btn-open-drawer-bottom"
              variant="secondary"
              onClick={() => {
                setDrawerPlacement('bottom');
                setDrawerOpen(true);
              }}
            >
              Mở Drawer Dưới (Bottom)
            </Button>
          </div>

          <div style={{ fontSize: '13px', color: '#64748B', marginTop: '12px' }}>
            Trạng thái hiện tại: <strong id="drawer-state-open">{drawerOpen ? 'ĐANG MỞ' : 'ĐANG ĐÓNG'}</strong> · Số lần đóng (onClose): <strong id="drawer-close-count">{drawerCloseCount}</strong> · Số lần xác nhận (onConfirm): <strong id="drawer-confirm-count">{drawerConfirmCount}</strong>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
            <Button
              id="btn-toggle-drawer-destroy"
              size="sm"
              variant="secondary"
              onClick={() => setDrawerDestroyOnClose(d => !d)}
            >
              Toggle destroyOnClose (Hiện tại: <strong id="drawer-destroy-mode">{drawerDestroyOnClose ? 'true' : 'false'}</strong>)
            </Button>
            <Button
              id="btn-toggle-unmount-drawer"
              size="sm"
              variant="danger"
              onClick={() => {
                setMountDrawerTest((m) => {
                  if (m) {
                    return false;
                  } else {
                    setDrawerOpen(false);
                    return true;
                  }
                });
              }}
            >
              Unmount Drawer (<strong id="drawer-mount-status">{mountDrawerTest ? 'mounted' : 'unmounted'}</strong>)
            </Button>
          </div>
        </div>

        {mountDrawerTest && (
          <Drawer
            id="test-drawer"
            open={drawerOpen}
            destroyOnClose={drawerDestroyOnClose}
            placement={drawerPlacement}
            title="Chi tiết đặt chỗ & hồ sơ chuyến bay VN216"
            onClose={() => {
              setDrawerOpen(false);
              setDrawerCloseCount(c => c + 1);
            }}
            onConfirm={() => {
              setDrawerConfirmCount(c => c + 1);
              setDrawerOpen(false);
            }}
            onCancel={() => {
              setDrawerOpen(false);
            }}
            confirmText="Xác nhận lưu hồ sơ"
            cancelText="Đóng ngăn kéo"
          >
          <div id="drawer-inner-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label htmlFor="drawer-first-focusable-input" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Ghi chú điều hành bay:
              </label>
              <input
                id="drawer-first-focusable-input"
                type="text"
                defaultValue="Kiểm tra thủ tục visa nối chuyến tại Tân Sơn Nhất"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>Hành trình bay: HAN ➔ SGN</div>
              <div style={{ fontSize: '13px', color: '#64748B' }}>Chuyến bay VN216 · Khởi hành: 09:00 · Hạ cánh: 11:15 · Tàu bay: B787</div>
            </div>

            <div style={{ height: '350px', backgroundColor: '#F1F5F9', padding: '16px', borderRadius: '6px', overflowY: 'auto' }}>
              <div style={{ fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Vùng nội dung dài cuộn bên trong (Scrollable):</div>
              <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
                Hành khách VIP yêu cầu hỗ trợ xe lăn từ sảnh đón khách đến tận cửa máy bay số 15 Nội Bài. Hành lý ký gửi bao gồm 02 kiện hành lý đặc biệt chứa thiết bị quay phim truyền hình đã được niêm phong an ninh hàng không.
              </p>
              <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
                Bữa trưa đặc biệt tiêu chuẩn Halal meal đã được xác nhận với bộ phận phục vụ suất ăn mặt đất Nội Bài (NCS) từ 24h trước giờ cất cánh.
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
                Hồ sơ thanh toán qua cổng thẻ tín dụng doanh nghiệp Airdata Corporate Card đã đối soát hoàn tất không có tranh chấp.
              </p>
            </div>

            <div>
              <button
                id="drawer-last-focusable-btn"
                type="button"
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#E2E8F0',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
                onClick={() => alert('Nút hành động phụ trong Drawer đã được click!')}
              >
                Hành động phụ trong Drawer
              </button>
            </div>
          </div>
        </Drawer>
      )}
    </section>

      {/* ========================================================================= */}
      {/* SECTION 15: STEPS COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-steps-showcase"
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
              15. Steps Component (Figma 4085:11552)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              6 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Chỉ báo tiến trình đa bước với ngữ nghĩa danh sách có thứ tự (ol, li), aria-current="step" cho bước đang xử lý, thông báo trạng thái văn bản trợ năng bên cạnh màu sắc và icon.
          </p>
        </div>

        {/* Row 1: Horizontal Steps */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
              Tiến trình ngang tiêu chuẩn (Horizontal Steps - Medium):
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                id="btn-step-prev"
                size="sm"
                variant="secondary"
                disabled={stepsCurrent <= 0}
                onClick={() => setStepsCurrent(c => Math.max(0, c - 1))}
              >
                Bước trước
              </Button>
              <Button
                id="btn-step-next"
                size="sm"
                variant="primary"
                disabled={stepsCurrent >= 3}
                onClick={() => setStepsCurrent(c => Math.min(3, c + 1))}
              >
                Bước kế tiếp
              </Button>
            </div>
          </div>

          <Steps
            id="steps-horizontal-demo"
            current={stepsCurrent}
            onChange={(idx) => {
              setStepsCurrent(idx);
              setStepsCallbackCount(c => c + 1);
            }}
            items={[
              {
                title: 'Đặt chỗ',
                description: 'Chọn hành trình & số ghế VN216',
              },
              {
                title: 'Xác thực hành khách',
                description: 'Nhập thông tin CCCD / Hộ chiếu',
              },
              {
                title: 'Thanh toán & Xuất vé',
                description: 'Cổng thanh toán thẻ hoặc QR Code',
              },
              {
                title: 'Hoàn tất hành trình',
                description: 'Gửi thẻ lên máy bay qua SMS/Email',
              },
            ]}
          />
          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '12px' }}>
            Bước hiện tại: <strong id="steps-current-val">{stepsCurrent}</strong> · Số lần click chuyển bước: <strong id="steps-callback-count">{stepsCallbackCount}</strong>
          </div>
        </div>

        {/* Row 2: Steps với Error status */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
            Bước gặp sự cố xử lý (Status = "error"):
          </div>
          <Steps
            id="steps-error-demo"
            current={1}
            status="error"
            items={[
              {
                title: 'Khởi tạo giao dịch',
                description: 'Đã sinh mã đặt chỗ AD26HN',
              },
              {
                title: 'Thanh toán ngân hàng',
                description: 'Giao dịch bị từ chối do thẻ hết hạn',
              },
              {
                title: 'Xuất vé điện tử',
                description: 'Chờ thanh toán thành công',
              },
            ]}
          />
        </div>

        {/* Row 3: Vertical Steps (Small Size) */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
            Tiến trình dọc kích thước nhỏ (Vertical Steps - Small):
          </div>
          <Steps
            id="steps-vertical-demo"
            direction="vertical"
            size="small"
            current={2}
            items={[
              {
                title: '07:30 · Tiếp nhận hành lý tại quầy B12',
                description: 'Đã cân kiện hành lý 23kg và gắn thẻ ưu tiên',
              },
              {
                title: '08:15 · Hoàn tất kiểm tra an ninh soi chiếu',
                description: 'Hành khách đã qua cửa kiểm soát số 2',
              },
              {
                title: '08:40 · Đang tập trung tại Cửa ra máy bay số 15',
                description: 'Chuẩn bị phát thanh thông báo lên tàu bay',
              },
              {
                title: '09:00 · Cất cánh đúng giờ theo lịch bay',
                description: 'Dự kiến thời tiết đường bay thuận lợi',
              },
            ]}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 16: RESULT COMPONENT SHOWCASE */}
      {/* ========================================================================= */}
      <section
        id="section-result-showcase"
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
              16. Result Component (Figma 4085:10956)
            </h2>
            <Badge variant="neutral" appearance="outline" size="sm">
              6 Variants Figma
            </Badge>
          </div>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Khung hiển thị kết quả giao dịch & phản hồi luồng nghiệp vụ với các trạng thái success, error, warning, info, 404, 403, 500. Tiêu đề ngữ nghĩa h2, khối hành động extra và vùng chi tiết bổ sung.
          </p>
        </div>

        {/* Trạng thái Result động */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
              Chuyển đổi trạng thái kết quả:
            </div>
            <Button
              id="btn-result-success"
              size="sm"
              variant={resultStatus === 'success' ? 'primary' : 'secondary'}
              onClick={() => setResultStatus('success')}
            >
              Thành công (Success)
            </Button>
            <Button
              id="btn-result-error"
              size="sm"
              variant={resultStatus === 'error' ? 'primary' : 'secondary'}
              onClick={() => setResultStatus('error')}
            >
              Lỗi (Error)
            </Button>
            <Button
              id="btn-result-warning"
              size="sm"
              variant={resultStatus === 'warning' ? 'primary' : 'secondary'}
              onClick={() => setResultStatus('warning')}
            >
              Cảnh báo (Warning)
            </Button>
            <Button
              id="btn-result-info"
              size="sm"
              variant={resultStatus === 'info' ? 'primary' : 'secondary'}
              onClick={() => setResultStatus('info')}
            >
              Thông tin (Info)
            </Button>
          </div>

          <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
            <Result
              id="result-interactive"
              status={resultStatus}
              title={
                resultStatus === 'success'
                  ? 'Xuất vé điện tử chuyến bay thành công!'
                  : resultStatus === 'error'
                  ? 'Không thể hoàn tất thanh toán hóa đơn'
                  : resultStatus === 'warning'
                  ? 'Cảnh báo: Thời gian giữ chỗ sắp hết hạn'
                  : 'Đang tổng hợp đối soát chứng từ chuyến bay'
              }
              subTitle={
                resultStatus === 'success'
                  ? 'Mã đặt chỗ AD26HN đã được cấp vé điện tử chính thức. Thông tin chi tiết vé đã được gửi đến hành khách.'
                  : resultStatus === 'error'
                  ? 'Giao dịch qua cổng thanh toán bị từ chối do thẻ thanh toán chưa kích hoạt tính năng thanh toán trực tuyến.'
                  : resultStatus === 'warning'
                  ? 'Mã đặt chỗ AD26HN chỉ được giữ chỗ trong vòng 30 phút. Vui lòng thanh toán trước 10:30.'
                  : 'Hệ thống tự động thực hiện đối soát dữ liệu hành khách và doanh thu vào cuối ca trực.'
              }
              extra={[
                <Button
                  key="primary-btn"
                  id="btn-result-action"
                  variant="primary"
                  onClick={() => setResultActionCount(c => c + 1)}
                >
                  {resultStatus === 'success' ? 'Xem vé điện tử' : 'Thực hiện lại thao tác'}
                </Button>,
                <Button key="secondary-btn" variant="secondary">
                  Về trang tổng quan
                </Button>,
              ]}
            >
              <div style={{ fontSize: '13px', color: '#334155' }}>
                <div style={{ fontWeight: 600, marginBottom: '6px' }}>Tóm tắt hồ sơ liên quan:</div>
                <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.6 }}>
                  <li>Mã số đặt chỗ: <strong>AD26HN</strong> · Hành trình: Hà Nội (HAN) ➔ TP.HCM (SGN)</li>
                  <li>Hành khách: Nguyễn Văn An · Chuyến bay: VN216 · Khởi hành: 09:00</li>
                  <li>Số lần click nút thao tác: <strong id="result-action-count">{resultActionCount}</strong></li>
                </ul>
              </div>
            </Result>
          </div>
        </div>

        {/* Result 404 trang không tìm thấy */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
            Kết quả trang lỗi 404 (Không tìm thấy tài nguyên):
          </div>
          <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
            <Result
              id="result-404-demo"
              status="404"
              title="404 - Không tìm thấy dữ liệu"
              subTitle="Hồ sơ chuyến bay hoặc hóa đơn yêu cầu không tồn tại hoặc đã được chuyển vào kho lưu trữ."
              extra={<Button variant="primary">Quay lại danh sách</Button>}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 17: RATE (ĐÁNH GIÁ SAO) - FIGMA 4085:10876 (24 VARIANTS) */}
      {/* ========================================================================= */}
      <section
        id="section-rate-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              17. Rate (Đánh giá Sao & Điểm số dịch vụ)
            </h2>
            <Badge variant="brand" size="sm">Figma 4085:10876 · 24 variants</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Hỗ trợ đánh giá sao chuẩn 5 sao, nửa sao (allowHalf: 4.5, 3.5, 2.5 theo native audit), biểu tượng tùy biến (Custom Icon Smile), bàn phím APG, đọc số sao trợ năng, hover preview không tự commit và xóa về 0.
          </p>
        </div>

        {/* Controls & Feedback */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '6px' }}>
          <Button
            id="btn-sync-rate-external"
            variant="secondary"
            size="sm"
            onClick={() => {
              setRateVal(5);
              setRateChangeCount(c => c + 1);
            }}
          >
            Đồng bộ từ ngoài (5 sao)
          </Button>
          <Button
            id="btn-toggle-rate-disabled"
            variant={rateDisabled ? 'danger' : 'subtle'}
            size="sm"
            onClick={() => setRateDisabled(!rateDisabled)}
          >
            {rateDisabled ? 'Bật lại Tương tác' : 'Vô hiệu hóa (Disabled)'}
          </Button>
          <Button
            id="btn-toggle-rate-readonly"
            variant={rateReadOnly ? 'primary' : 'subtle'}
            size="sm"
            onClick={() => setRateReadOnly(!rateReadOnly)}
          >
            {rateReadOnly ? 'Tắt Chỉ đọc' : 'Chỉ đọc (ReadOnly)'}
          </Button>
          <div style={{ fontSize: '13px', color: '#334155', display: 'flex', gap: '16px', marginLeft: 'auto' }}>
            <span>Giá trị hiện tại: <strong id="rate-value-display">{rateVal}</strong></span>
            <span>Hover preview: <strong id="rate-hover-display">{rateHoverVal ?? 'none'}</strong></span>
            <span>Số lần commit: <strong id="rate-change-count">{rateChangeCount}</strong></span>
          </div>
        </div>

        {/* Variants Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {/* Interactive Rate */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Đánh giá tiêu chuẩn 5 sao (Tương tác chuột/phím, allowClear, hover preview):
            </div>
            <Rate
              id="interactive-rate"
              value={rateVal}
              disabled={rateDisabled}
              readOnly={rateReadOnly}
              onChange={(v) => {
                setRateVal(v);
                setRateChangeCount(c => c + 1);
              }}
              onHoverChange={(v) => setRateHoverVal(v)}
              tooltips={['Rất tệ', 'Chưa hài lòng', 'Bình thường', 'Hài lòng', 'Xuất sắc']}
            />
          </div>

          {/* Half Star Rate */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Đánh giá nửa sao (allowHalf: 0.5 - 5.0, có bằng chứng native Figma 21-28):
            </div>
            <Rate
              id="half-star-rate"
              allowHalf
              defaultValue={3.5}
            />
          </div>

          {/* Custom Character / Icon (Smile) */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Biểu tượng tùy biến (Custom Icon Smile theo Figma node 0-1):
            </div>
            <Rate
              id="custom-char-rate"
              character={({ index, value }) => <SmileCustomIcon filled={value >= index + 1} />}
              defaultValue={4}
            />
          </div>

          {/* 4 Items and 3 Items Variants */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Quy mô mục: 4 sao (quadruple) & 3 sao (triple):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '12px', color: '#64748B', width: '50px' }}>4 sao:</span>
                <Rate id="rate-quadruple" count={4} defaultValue={3} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '12px', color: '#64748B', width: '50px' }}>3 sao:</span>
                <Rate id="rate-triple" count={3} defaultValue={2} />
              </div>
            </div>
          </div>

          {/* Disabled & ReadOnly */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Trạng thái Cố định & Khóa (Disabled & ReadOnly):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '12px', color: '#64748B', width: '70px' }}>Disabled:</span>
                <Rate id="disabled-rate" disabled value={4} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '12px', color: '#64748B', width: '70px' }}>ReadOnly:</span>
                <Rate id="readonly-rate" readOnly allowHalf value={4.5} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 18: SLIDER (THANH TRƯỢT GIÁ TRỊ) - FIGMA 4085:11223 (24 VARIANTS) */}
      {/* ========================================================================= */}
      <section
        id="section-slider-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              18. Slider (Thanh trượt Giá trị & Khoảng chọn)
            </h2>
            <Badge variant="brand" size="sm">Figma 4085:11223 · 24 variants</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Độ cao 32px chuẩn control box, đường ray 4px, nút kéo 14x14px viền xanh thương hiệu. Hỗ trợ Single / Range (2 thumb độc lập, chính sách gặp nhau không vượt biên), bước số thập phân chính xác tránh sai số nhị phân, điểm mốc đánh dấu (Marks) và icon đầu/cuối.
          </p>
        </div>

        {/* Controls Bar */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '6px' }}>
          <Button
            id="btn-sync-slider-single"
            variant="secondary"
            size="sm"
            onClick={() => {
              setSliderSingleVal(80);
              setSliderSingleChanges(c => c + 1);
            }}
          >
            Đồng bộ Single (80)
          </Button>
          <Button
            id="btn-sync-slider-range"
            variant="secondary"
            size="sm"
            onClick={() => {
              setSliderRangeVal([10, 90]);
              setSliderRangeChanges(c => c + 1);
            }}
          >
            Đồng bộ Range ([10, 90])
          </Button>
          <div style={{ fontSize: '13px', color: '#334155', display: 'flex', gap: '16px', marginLeft: 'auto' }}>
            <span>Single: <strong id="single-slider-val-display">{sliderSingleVal}</strong> (lần đổi: <span id="single-slider-count-display">{sliderSingleChanges}</span>)</span>
            <span>Range: <strong id="range-slider-val-display">[{sliderRangeVal[0]}, {sliderRangeVal[1]}]</strong> (lần đổi: <span id="range-slider-count-display">{sliderRangeChanges}</span>)</span>
            <span>Thập phân: <strong id="decimal-slider-val-display">{sliderDecimalVal}</strong></span>
          </div>
        </div>

        {/* Sliders Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Standard Single Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Single Slider (Kéo thả pointer, phím mũi tên/PageUp/Down/Home/End):
            </div>
            <Slider
              id="single-slider"
              value={sliderSingleVal}
              min={0}
              max={100}
              step={1}
              onChange={(v) => {
                setSliderSingleVal(v);
                setSliderSingleChanges(c => c + 1);
              }}
            />
          </div>

          {/* Dual Thumb Range Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Dual Thumb Range Slider (Khoảng chọn giá vé, kẹp an toàn khi 2 thumb gặp nhau):
            </div>
            <Slider
              id="range-slider"
              range
              value={sliderRangeVal}
              min={0}
              max={100}
              step={5}
              onChange={(v) => {
                setSliderRangeVal(v);
                setSliderRangeChanges(c => c + 1);
              }}
            />
          </div>

          {/* Decimal Step Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Bước nhảy thập phân chính xác (step=0.1, min=0, max=5, 0 sai số nhị phân):
            </div>
            <Slider
              id="decimal-slider"
              value={sliderDecimalVal}
              min={0}
              max={5}
              step={0.1}
              onChange={(v) => {
                setSliderDecimalVal(v);
                setSliderDecimalChanges(c => c + 1);
              }}
            />
          </div>

          {/* Marks Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Điểm mốc đánh dấu (Marks: 0°C, 26°C, 37°C, 100°C theo Figma):
            </div>
            <Slider
              id="marks-slider"
              defaultValue={37}
              marks={{
                0: '0°C',
                26: '26°C',
                37: '37°C',
                100: { style: { color: '#E11D48', fontWeight: 600 }, label: '100°C' },
              }}
            />
          </div>

          {/* Icons Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Slider kèm biểu tượng đầu & cuối (Frown 16x16 ➔ Smile 16x16):
            </div>
            <Slider
              id="icons-slider"
              defaultValue={60}
              prefixIcon={<SliderFrownIcon />}
              suffixIcon={<SliderSmileIcon />}
            />
          </div>

          {/* Disabled Slider */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Thanh trượt vô hiệu hóa (Disabled state):
            </div>
            <Slider
              id="disabled-slider"
              disabled
              defaultValue={45}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 19: UPLOAD (TẢI LÊN TẬP TIN) - FIGMA 4085:11741 (16 VARIANTS) */}
      {/* ========================================================================= */}
      <section
        id="section-upload-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              19. Upload (Tải lên Tập tin & Ảnh hồ sơ)
            </h2>
            <Badge variant="brand" size="sm">Figma 4085:11741 · 16 variants</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Xử lý tệp hoàn toàn local (không kết nối mạng); hỗ trợ định dạng file / picture (thumbnail 48x48); kiểm tra logic accept/kích thước/số lượng; cho phép chọn lại cùng một tệp; tự động quản lý và giải phóng Object URLs khi xóa/unmount; nút xóa có aria-label và tên tệp dài bọc chữ an toàn.
          </p>
        </div>

        {/* Upload Status Summary */}
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '6px' }}>
          <span>Số tệp hiện tại: <strong id="upload-file-count">{uploadFileList.length}</strong></span>
          <span>Số lần đổi/thao tác: <strong id="upload-change-count">{uploadChanges}</strong></span>
          <span>Tệp vừa xóa: <strong id="upload-last-removed">{uploadLastRemoved || '(chưa có)'}</strong></span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Interactive File Upload */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Tải lên dạng tệp thông thường (listType="file", accept=".pdf,.png,.jpg", max 5MB):
            </div>
            <Upload
              id="interactive-upload"
              accept=".pdf,.png,.jpg,.jpeg"
              maxSize={5 * 1024 * 1024}
              maxCount={5}
              fileList={uploadFileList}
              onChange={({ fileList }) => {
                setUploadFileList(fileList);
                setUploadChanges(c => c + 1);
              }}
              onRemove={(file) => {
                setUploadLastRemoved(file.name);
                return true;
              }}
            />
          </div>

          {/* Picture Upload with Thumbnail Previews */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Tải lên dạng hình ảnh (listType="picture", thumbnail 48x48 preview theo Figma):
            </div>
            <Upload
              id="picture-upload"
              listType="picture"
              accept="image/*"
              defaultFileList={[
                {
                  uid: 'pic-1',
                  name: 'anh-the-hanh-khach.png',
                  size: 420000,
                  status: 'done',
                  thumbUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" fill="%23E2E8F0"/><circle cx="24" cy="20" r="8" fill="%2394A3B8"/><path d="M12 40c0-6.627 5.373-12 12-12s12 5.373 12 12" fill="%2394A3B8"/></svg>',
                },
              ]}
            />
          </div>

          {/* Explicit Mocked States Showcase */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              [Mô phỏng] Các trạng thái Uploading, Hoàn tất & Lỗi từ chối:
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '12px' }}>
              Minh họa trực quan thanh tiến trình tải lên, trạng thái thành công, và tệp bị từ chối kèm lý do lỗi.
            </div>
            <Upload
              id="mocked-states-upload"
              fileList={[
                { uid: 'ms-1', name: 'ho-so-hanh-khach-dang-tai.pdf', size: 1048576, status: 'uploading', percent: 65 },
                { uid: 'ms-2', name: 'chung-tu-thanh-toan-thanh-cong.pdf', size: 524288, status: 'done' },
                { uid: 'ms-3', name: 'tep-thuc-thi-nguy-hiem.exe', size: 8388608, status: 'error', errorMessage: 'Tệp không đúng định dạng cho phép (.pdf,.png)' },
              ]}
            />
          </div>

          {/* Disabled Upload */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
              Tải lên bị vô hiệu hóa (Disabled state):
            </div>
            <Upload
              id="disabled-upload"
              disabled
              defaultFileList={[
                { uid: 'dis-1', name: 'tep-khoa-khong-cho-chinh-sua.pdf', size: 128000, status: 'done' },
              ]}
            />
          </div>

          {/* Advanced Test Fixture: maxCount retention & Object URL Lifecycle */}
          <div style={{ padding: '16px', border: '1px solid #E2E8F0', borderRadius: '6px', gridColumn: '1 / -1', backgroundColor: '#F8FAFC' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Kiểm thử Nâng cao: Bảo toàn Danh sách khi Vượt maxCount & Vòng đời Object URL
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '12px' }}>
              Giới hạn maxCount=2. Khi chọn thêm tệp thứ 3, tệp mới bị từ chối kèm lỗi rõ ràng; 2 tệp ban đầu hoàn toàn được bảo toàn (không bị slice).
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
                  1. Test Giữ Danh Sách Cũ (maxCount=2):
                </div>
                <Upload
                  id="maxcount-test-upload"
                  maxCount={2}
                  fileList={maxCountTestFileList}
                  onChange={({ fileList }) => setMaxCountTestFileList(fileList)}
                />
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#475569' }}>
                  Tệp trong danh sách: <strong id="maxcount-test-filenames">{maxCountTestFileList.map((f) => f.name).join(', ')}</strong>
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
                  2. Test Vòng Đời Object URL:
                </div>
                {mountUrlTestUpload && (
                  <Upload
                    id="url-lifecycle-upload"
                    listType="picture"
                    fileList={urlTestFileList}
                    onChange={({ fileList }) => setUrlTestFileList(fileList)}
                  />
                )}
                <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button
                    id="btn-clear-url-test-list"
                    size="sm"
                    variant="secondary"
                    onClick={() => setUrlTestFileList([])}
                  >
                    Xóa Danh sách (Controlled)
                  </Button>
                  <Button
                    id="btn-unmount-url-test-upload"
                    size="sm"
                    variant="subtle"
                    onClick={() => setMountUrlTestUpload(false)}
                  >
                    Unmount Component
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 20: NOTIFICATION (THÔNG BÁO NỔI TOAST) - FIGMA 4085:10767 (2 VARIANTS) */}
      {/* ========================================================================= */}
      <section
        id="section-notification-showcase"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              20. Notification (Thông báo nổi Toast & Sự kiện hệ thống)
            </h2>
            <Badge variant="brand" size="sm">Figma 4085:10767 · 2 variants (Icon=true/false)</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Thành phần thông báo độc lập (không tái sử dụng Alert). Kích thước chuẩn Figma 384px, đổ bóng toast nổi, icon trạng thái 24px, hỗ trợ nhiều thông báo đồng thời, cập nhật/đóng theo key ổn định, tự động đóng với tính năng tạm dừng khi hover/focus, không cướp focus và tuân thủ WAI-ARIA live region.
          </p>
        </div>

        {/* Trigger Buttons Toolbar */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '6px' }}>
          <Button
            id="btn-trigger-notice-info"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.info({
                message: 'Thông tin chuyến bay VN-216',
                description: 'Chuyến bay Hà Nội ➔ TP.HCM đã chuyển sang cửa khởi hành Gate 12.',
                duration: 4.5,
              });
            }}
          >
            Thông báo Info
          </Button>
          <Button
            id="btn-trigger-notice-success"
            variant="primary"
            size="sm"
            onClick={() => {
              notification.success({
                message: 'Xuất vé điện tử thành công',
                description: 'Mã đặt chỗ AD26HN đã được cấp vé chính thức và gửi SMS đến hành khách.',
                duration: 4.5,
              });
            }}
          >
            Thông báo Success
          </Button>
          <Button
            id="btn-trigger-notice-warning"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.warning({
                message: 'Cảnh báo thời tiết tại Nội Bài',
                description: 'Khu vực có giông bão nhẹ, chuyến bay có thể chậm khởi hành 15 phút.',
                duration: 4.5,
              });
            }}
          >
            Thông báo Warning
          </Button>
          <Button
            id="btn-trigger-notice-error"
            variant="danger"
            size="sm"
            onClick={() => {
              notification.error({
                message: 'Lỗi giao dịch thanh toán',
                description: 'Thẻ tín dụng không đủ hạn mức hoặc bị từ chối bởi ngân hàng phát hành.',
                duration: 4.5,
              });
            }}
          >
            Thông báo Error
          </Button>
          <Button
            id="btn-trigger-notice-persistent"
            variant="subtle"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'stable-flight-notice',
                message: 'Yêu cầu xác nhận hồ sơ bay',
                description: 'Vui lòng kiểm tra lại họ tên hành khách trước khi đóng sổ chuyến bay.',
                duration: null,
                btn: (
                  <Button
                    id="btn-notice-action-confirm"
                    size="sm"
                    variant="primary"
                    onClick={() => setNoticeLastAction('Đã bấm Xác nhận')}
                  >
                    Xác nhận hồ sơ
                  </Button>
                ),
                onClose: () => setNoticeCloseCount(c => c + 1),
              });
            }}
          >
            Thông báo Khóa (Persistent Key)
          </Button>
          <Button
            id="btn-update-notice-persistent"
            variant="subtle"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'stable-flight-notice',
                message: 'Hồ sơ bay đã được cập nhật thành công',
                description: 'Dữ liệu hành khách đã đồng bộ vào hệ thống quản lý bay Airdata.',
                duration: null,
                onClose: () => setNoticeCloseCount((c) => c + 1),
              });
            }}
          >
            Cập nhật lại Key
          </Button>
          <Button
            id="btn-close-notice-persistent"
            variant="subtle"
            size="sm"
            onClick={() => notification.close('stable-flight-notice')}
          >
            Đóng Key
          </Button>
          <Button
            id="btn-destroy-all-notices"
            variant="ghost"
            size="sm"
            onClick={() => notification.destroy()}
          >
            Đóng Tất cả
          </Button>

          {/* Test Controls for Verification */}
          <Button
            id="btn-trigger-notice-duration-test"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'test-duration-update-key',
                message: 'Thông báo ban đầu (duration 10s)',
                duration: 10,
              });
            }}
          >
            Tạo Notice 10s
          </Button>
          <Button
            id="btn-update-notice-short-duration"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'test-duration-update-key',
                message: 'Thông báo đã rút ngắn (duration 0.6s)',
                duration: 0.6,
              });
            }}
          >
            Đổi Duration 0.6s
          </Button>
          <Button
            id="btn-trigger-notice-hover-focus"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'test-hover-focus-key',
                message: 'Thông báo thử nghiệm Hover & Focus',
                description: 'Chứa 2 nút tương tác bên trong để kiểm tra di chuyển focus giữa các nút.',
                duration: 0.8,
                btn: (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button id="btn-notice-inner-1" size="sm" variant="primary">Nút A</Button>
                    <Button id="btn-notice-inner-2" size="sm" variant="secondary">Nút B</Button>
                  </div>
                ),
              });
            }}
          >
            Tạo Notice Hover/Focus (0.8s)
          </Button>
          <Button
            id="btn-trigger-notice-idempotent-close"
            variant="secondary"
            size="sm"
            onClick={() => {
              notification.open({
                key: 'test-idempotent-cb-key',
                message: 'Thông báo kiểm tra callback duy nhất',
                duration: 10,
                onClose: () => {
                  (window as any).__noticeIdempotentCallbackCount = ((window as any).__noticeIdempotentCallbackCount || 0) + 1;
                  setNoticeCloseCount((c) => c + 1);
                },
              });
            }}
          >
            Tạo Notice Callback Test
          </Button>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', fontSize: '13px', color: '#475569' }}>
          <span>Thao tác cuối: <strong id="notice-last-action">{noticeLastAction || '(chưa có)'}</strong></span>
          <span>Số lần đóng qua callback: <strong id="notice-close-count">{noticeCloseCount}</strong></span>
        </div>

        {/* Static Notification Preview Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
          {/* Variant 1: Icon=true */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Biến thể có Icon (Figma Icon=true, 384x168):
            </div>
            <NotificationNotice
              noticeKey="static-with-icon"
              type="info"
              message="Lịch trình bay đã được phê duyệt"
              description="Toàn bộ phi hành đoàn và hành khách đã hoàn tất thủ tục xuất cảnh tại cửa khẩu Nội Bài."
              duration={null}
              btn={<Button size="sm" variant="primary">Xem biên bản</Button>}
              onInternalClose={() => {}}
            />
          </div>

          {/* Variant 2: Icon=false */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              Biến thể không có Icon (Figma Icon=false, 384x146):
            </div>
            <NotificationNotice
              noticeKey="static-no-icon"
              icon={false}
              message="Thông báo bảo trì định kỳ hạ tầng"
              description="Hệ thống cơ sở dữ liệu vé sẽ tiến hành tối ưu hóa chỉ mục vào lúc 02:00 sáng ngày mai."
              duration={null}
              btn={<Button size="sm" variant="secondary">Chi tiết lịch</Button>}
              onInternalClose={() => {}}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 21: NARROW CONTAINER 340px OVERFLOW & WRAPPING TEST */}
      {/* ========================================================================= */}
      <section
        id="section-narrow-container-test"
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
        <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0F172A' }}>
              17. Kiểm thử Bọc chữ & Không tràn Container 340px (Narrow Box QA)
            </h2>
            <Badge variant="brand" size="sm">Đạt chuẩn Responsive</Badge>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
            Xác minh độ ổn định hiển thị của Descriptions, Statistic, List, Timeline, Avatar, Tag, Segmented, InputNumber, Collapse, Drawer trigger, Steps, Result bên trong khung chứa giới hạn 340px với câu tiếng Việt dài và văn bản đa dòng.
          </p>
        </div>

        <div
          id="narrow-box-340"
          style={{
            width: '340px',
            maxWidth: '100%',
            padding: '16px',
            border: '2px dashed #94A3B8',
            borderRadius: '8px',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxSizing: 'border-box',
          }}
        >
          {/* Narrow Descriptions */}
          <div id="narrow-desc-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Descriptions 340px:</div>
            <Descriptions
              id="desc-in-narrow-box"
              bordered={true}
              size="small"
              layout="vertical"
              column={1}
            >
              <Descriptions.Item label="Ghi chú điều hành bay đặc biệt">
                Hành khách VIP yêu cầu hỗ trợ xe lăn từ sảnh đón khách đến tận cửa máy bay số 15 Nội Bài kèm thủ tục ưu tiên nhanh.
              </Descriptions.Item>
            </Descriptions>
          </div>

          {/* Narrow Statistic */}
          <div id="narrow-stat-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Statistic 340px:</div>
            <Statistic
              id="stat-in-narrow-box"
              title="Tổng hoàn vé & bồi hoàn hành khách"
              value={-28490000}
              prefix="₫"
              suffix="VNĐ"
              trend="down"
              trendValue="-12.8%"
              trendLabel="vượt định mức 24h"
            />
          </div>

          {/* Narrow List */}
          <div id="narrow-list-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>List 340px:</div>
            <List
              id="list-in-narrow-box"
              size="small"
              bordered={true}
            >
              <List.Item id="narrow-list-item-1">
                <List.Item.Meta
                  title="VN216 · Cập nhật cửa khởi hành"
                  description="Cửa ra máy bay đã chuyển từ Cửa 12 sang Cửa 15 do lưu lượng sân đỗ tăng cao."
                />
              </List.Item>
            </List>
          </div>

          {/* Narrow Timeline */}
          <div id="narrow-timeline-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Timeline 340px:</div>
            <Timeline
              id="timeline-in-narrow-box"
              mode="left"
            >
              <Timeline.Item color="success" status="completed">
                08:30 · Đã hoàn tất đối soát chứng từ chuyến bay
              </Timeline.Item>
              <Timeline.Item color="primary" status="in-progress">
                08:45 · Chờ xác nhận từ cơ quan quản lý không lưu
              </Timeline.Item>
            </Timeline>
          </div>

          {/* Narrow Avatar */}
          <div id="narrow-avatar-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Avatar 340px:</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Avatar id="avatar-in-narrow-box-1" size="medium" badge="numeric" count={99} alt="Đặng Văn Hậu">Đặng Văn Hậu</Avatar>
              <Avatar id="avatar-in-narrow-box-2" size="medium" badge="dot" shape="square" alt="Nguyễn Hoàng Anh">Nguyễn Hoàng Anh</Avatar>
              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.3 }}>
                Tổ trưởng tiếp viên chuyến bay VN123 đang trực tuyến
              </div>
            </div>
          </div>

          {/* Narrow Tag */}
          <div id="narrow-tag-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Tag 340px:</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <Tag id="tag-in-narrow-box-1" color="volcano" closable={true}>Chuyến bay đêm</Tag>
              <Tag id="tag-in-narrow-box-2" color="gold">VIP Priority</Tag>
              <Tag id="tag-in-narrow-box-3" color="lime">Đối soát OK</Tag>
              <Tag id="tag-in-narrow-box-4" color="magenta">Khuyến mại 50%</Tag>
            </div>
          </div>

          {/* Narrow Segmented */}
          <div id="narrow-segmented-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Segmented 340px (Block Mode):</div>
            <Segmented
              id="segmented-in-narrow-box"
              block={true}
              size="small"
              defaultValue="Ngày"
              options={['Ngày', 'Tuần', 'Tháng', 'Năm']}
            />
          </div>

          {/* Narrow InputNumber */}
          <div id="narrow-inputnumber-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>InputNumber 340px:</div>
            <InputNumber
              id="inputnumber-in-narrow-box"
              size="small"
              defaultValue={150000}
              step={5000}
              addonBefore="₫"
              addonAfter="VND"
            />
          </div>

          {/* Narrow Collapse */}
          <div id="narrow-collapse-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Collapse 340px:</div>
            <Collapse
              id="collapse-in-narrow-box"
              defaultActiveKey={['nc-1']}
              items={[
                {
                  key: 'nc-1',
                  label: 'Quy định hàng không thu hẹp 340px',
                  children: 'Toàn bộ nội dung và văn bản tiếng Việt dài tự động bọc dòng mượt mà không gây tràn khung ngang.',
                },
              ]}
            />
          </div>

          {/* Narrow Drawer Trigger */}
          <div id="narrow-drawer-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Drawer Trigger 340px:</div>
            <Button
              id="btn-drawer-in-narrow-box"
              variant="secondary"
              size="sm"
              style={{ width: '100%' }}
              onClick={() => {
                setDrawerPlacement('right');
                setDrawerOpen(true);
              }}
            >
              Mở Drawer từ khung hẹp 340px
            </Button>
          </div>

          {/* Narrow Steps */}
          <div id="narrow-steps-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Steps 340px (Vertical):</div>
            <Steps
              id="steps-in-narrow-box"
              direction="vertical"
              size="small"
              current={1}
              items={[
                { title: 'Khởi tạo', description: 'Đã sinh mã hồ sơ đặt chỗ' },
                { title: 'Thanh toán', description: 'Đang xử lý qua cổng thẻ' },
                { title: 'Hoàn tất', description: 'Gửi vé điện tử' },
              ]}
            />
          </div>

          {/* Narrow Result */}
          <div id="narrow-result-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Result 340px:</div>
            <Result
              id="result-in-narrow-box"
              status="info"
              title="Thông báo 340px"
              subTitle="Văn bản mô tả phụ được bọc gọn gàng trong giới hạn chiều ngang 340px."
            />
          </div>

          {/* Narrow Rate */}
          <div id="narrow-rate-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Rate 340px:</div>
            <Rate id="rate-in-narrow-box" defaultValue={4} allowHalf />
          </div>

          {/* Narrow Slider */}
          <div id="narrow-slider-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Slider 340px:</div>
            <Slider id="slider-in-narrow-box" defaultValue={40} />
          </div>

          {/* Narrow Upload */}
          <div id="narrow-upload-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Upload 340px (Long Filename Wrap):</div>
            <Upload
              id="upload-in-narrow-box"
              defaultFileList={[
                {
                  uid: 'narrow-f1',
                  name: 'tai-lieu-xac-nhan-dat-cho-chuyen-bay-ad26hn-tu-ha-noi-den-da-nang-ngay-06-11-2026.pdf',
                  size: 2048000,
                  status: 'done',
                },
              ]}
            />
          </div>

          {/* Narrow Notification */}
          <div id="narrow-notification-box">
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px' }}>Notification Card 340px:</div>
            <NotificationNotice
              id="notification-in-narrow-box"
              noticeKey="narrow-notice-preview"
              type="info"
              message="Thông báo trong khung 340px"
              description="Văn bản mô tả thông báo tự động bọc dòng chuẩn xác không gây tràn ngang."
              duration={null}
              onInternalClose={() => {}}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
