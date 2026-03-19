import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AuntCassBiggestFan extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '138_AZS',
            internalName: 'aunt cass_biggest fan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HAPPY TO HELP] Whenever this character quests, chosen Inventor character gets +1 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Inventor),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                }),
            },
        });
    }
}
