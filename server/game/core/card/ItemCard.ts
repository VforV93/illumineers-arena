import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import { PlayItemAction } from '../../actions/PlayItemAction';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import type { IBasicAbilityRegistrar } from './AbilityRegistrationInterfaces';
import { ZoneName } from '../Constants';
import type { Player } from '../Player';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { IPlayableCard } from './baseClasses/PlayableCard';
import type { IItemCard } from './propertyMixins/ItemProperties';
import { WithItemProperties } from './propertyMixins/ItemProperties';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { registerStateBase } from '../state/class-decorators';


const ItemCardParent = WithItemProperties(WithStandardAbilitySetup(InPlayCard));

@registerStateBase()
export class ItemCardInternal extends ItemCardParent implements IItemCard {
    protected _entersExertedFromPlayAction?: boolean;

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        if (this._entersExertedFromPlayAction) {
            return new PlayItemAction(this.game, this, { ...properties, entersExerted: true });
        }
        return new PlayItemAction(this.game, this, properties);
    }

    protected override callSetupWithRegistrar() {
        this.setupCardAbilities(this.getAbilityRegistrar() as IBasicAbilityRegistrar<this>);
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Item:
                this.setExertEnabled(true);
                this.setUnderZoneEnabled(true);
                break;
            case ZoneName.Inkwell:
                this.setExertEnabled(true);
                this.setUnderZoneEnabled(false);
                break;
            default:
                this.setExertEnabled(false);
                this.setUnderZoneEnabled(false);
                break;
        }
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCard {
        return true;
    }

    /**
     * Call from setupCardAbilities to declare that this item always enters play exerted.
     * Sets the flag on the play action and registers the printed-text ability in one call.
     * @param abilityName - The bracketed ability name shown in the card panel, e.g. '[WATCH CLOSELY]'
     */
    protected configureEntersExerted(abilityName: string): void {
        this._entersExertedFromPlayAction = true;
        this.addPrintedTextAbility({ name: abilityName, text: 'This item enters play exerted.' });
    }
}

@registerStateBase()
export class ItemCard extends ItemCardInternal {
    protected override state: never;
}