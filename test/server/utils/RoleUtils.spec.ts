import sinon from 'sinon';

import { logger } from '../../../server/logger';
import { mapKofiTierToRole, Role } from '../../../server/utils/RoleUtils';

describe('RoleUtils - mapKofiTierToRole', function() {
    let warnStub: sinon.SinonStub;

    beforeEach(function() {
        warnStub = sinon.stub(logger, 'warn');
    });

    afterEach(function() {
        warnStub.restore();
    });

    it('returns Role.Legendary for the "Legendary" Ko-fi tier', function() {
        const result = mapKofiTierToRole('Legendary');
        expect(result).toBe(Role.Legendary);
        expect(warnStub.called).toBe(false);
    });

    it('returns Role.Enchanted for the "Enchanted" Ko-fi tier', function() {
        const result = mapKofiTierToRole('Enchanted');
        expect(result).toBe(Role.Enchanted);
        expect(warnStub.called).toBe(false);
    });

    it('returns Role.Common and logs a warn for an unrecognized tier name', function() {
        const result = mapKofiTierToRole('PlatinumRadiant');
        expect(result).toBe(Role.Common);
        expect(warnStub.calledOnce).toBe(true);
        const [message, context] = warnStub.firstCall.args;
        expect(message).toContain('unrecognized');
        expect(context).toEqual(jasmine.objectContaining({ tierName: 'PlatinumRadiant' }));
    });

    it('returns Role.Common silently when tierName is null (donation with no tier)', function() {
        const result = mapKofiTierToRole(null);
        expect(result).toBe(Role.Common);
        expect(warnStub.called).toBe(false);
    });

    it('returns Role.Common silently when tierName is undefined', function() {
        const result = mapKofiTierToRole(undefined);
        expect(result).toBe(Role.Common);
        expect(warnStub.called).toBe(false);
    });

    it('is case-sensitive — lowercase tier name is treated as unrecognized', function() {
        // Ko-fi tier names are authored in the dashboard with exact casing;
        // a casing drift on either side must be visible via the warn log,
        // not silently mapped to Common.
        const result = mapKofiTierToRole('legendary');
        expect(result).toBe(Role.Common);
        expect(warnStub.calledOnce).toBe(true);
    });
});
