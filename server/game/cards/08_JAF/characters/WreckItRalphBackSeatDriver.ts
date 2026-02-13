import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class WreckItRalphBackSeatDriver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '135_JAF',
            internalName: 'wreck-it ralph_back seat driver',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CHARGED UP] When you play this character, chosen Racer character gets +4 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Racer),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 4, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 })
                })
            }
        });
    }
}
