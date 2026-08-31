package com.houseprice.backend;

import com.houseprice.backend.model.PredictionResult;
import com.houseprice.backend.model.PropertyQuery;
import com.houseprice.backend.repository.PredictionResultRepository;
import com.houseprice.backend.repository.PropertyQueryRepository;
import com.houseprice.backend.service.DatabaseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseServiceTest {

    @Mock
    private PropertyQueryRepository queryRepository;

    @Mock
    private PredictionResultRepository resultRepository;

    @InjectMocks
    private DatabaseService databaseService;

    private PropertyQuery savedQuery;

    @BeforeEach
    void setup() {
        savedQuery = new PropertyQuery();
        savedQuery.setId(1L);
        savedQuery.setSqft(1500);
        savedQuery.setBath(2);
        savedQuery.setBhk(3);
    }

    @Test
    void saveQueryShouldSaveAndReturnQuery() {
        when(queryRepository.save(any(PropertyQuery.class))).thenReturn(savedQuery);

        PropertyQuery result = databaseService.saveQuery(1500, 2, 3);

        assertNotNull(result);
        assertEquals(1500, result.getSqft());
        assertEquals(2, result.getBath());
        assertEquals(3, result.getBhk());
        verify(queryRepository, times(1)).save(any(PropertyQuery.class));
    }

    @Test
    void saveResultShouldSaveAndReturnResult() {
        // Capture what the service actually saves
        org.mockito.ArgumentCaptor<PredictionResult> captor = org.mockito.ArgumentCaptor.forClass(PredictionResult.class);
        when(resultRepository.save(captor.capture())).thenAnswer(invocation -> {
            PredictionResult r = invocation.getArgument(0);
            r.setId(1L);
            return r;
        });

        PredictionResult result = databaseService.saveResult(savedQuery, 120.5, "Test report");

        assertNotNull(result);
        assertEquals(120.5, result.getPredictedPrice());
        assertEquals("Test report", result.getAiReport());
        assertEquals(savedQuery, result.getPropertyQuery());
        verify(resultRepository, times(1)).save(any(PredictionResult.class));
    }
}
