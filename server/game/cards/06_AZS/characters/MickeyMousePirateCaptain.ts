import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, CardType, DamageModificationType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Mickey Mouse.) MARINER'S MIGHT Whenever this character quests, chosen Pirate character gets +2 <STRENGTH> and gains "This character takes no damage from challenges" this turn.

export default class MickeyMousePirateCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '103_AZS',
            internalName: 'mickey mouse_pirate captain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[MARINER\'S MIGHT] Whenever this character quests, chosen Pirate character gets +2 <STRENGTH> and gains "This character takes no damage from challenges" this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: [
                        AbilityHelper.ongoingEffects.modifyStats({
                            strength: 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        }),
                        AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                            title: 'This character takes no damage from challenges this turn.',
                            type: AbilityType.DamageModification,
                            modificationType: DamageModificationType.PreventAll,
                            damageOfType: DamageSourceType.Attack
                        })
                    ]
                })
            }
        });
    }
}
