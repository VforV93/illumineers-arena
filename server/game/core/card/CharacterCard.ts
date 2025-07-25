import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { Player } from '../Player';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { CardType, ZoneName } from '../Constants';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { IPlayableCard } from './baseClasses/PlayableCard';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';
import { WithCharacterProperties } from './propertyMixins/CharacterProperties';
import * as Contract from '../utils/Contract';

const CharacterCardParent = WithCharacterProperties(WithStandardAbilitySetup(InPlayCard));

export class CharacterCardInternal extends CharacterCardParent implements ICharacterCard {  //  ICardCanChangeControllers  TODO to remove?
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        // superclasses check that we are a unit, check here that we are a non-leader unit
        Contract.assertEqual(this.printedType, CardType.Character);
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }


    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Play:
                // this.setActiveAttackEnabled(true);
                // this.setDamageEnabled(true);
                this.setExertEnabled(true);
                // this.setUpgradesEnabled(true);
                // this.setCaptureZoneEnabled(true);
                break;

            case ZoneName.Inkwell:
                // this.setActiveAttackEnabled(false);
                // this.setDamageEnabled(false);
                this.setExertEnabled(true);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;

            default:
                // this.setActiveAttackEnabled(false);
                // this.setDamageEnabled(false);
                this.setExertEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;
        }
    }

    // public override checkIsAttachable(): void {
    //     Contract.assertTrue(this.hasSomeTrait(Trait.Pilot));
    // }
}

/** used for derived implementations classes. */
export class CharacterCard extends CharacterCardInternal {
    protected override state: never;
}
