import AbilityHelper from '../../../AbilityHelper';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FlashRecordsSpecialist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_WHI',
            internalName: 'flash_records specialist',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[HOLD... YOUR HORSES]', text: 'This character enters play exerted.' });
        registrar.addWhenQuestTriggeredAbility({
            title: '[DEEP RESEARCH] Whenever this character quests, you may give chosen Detective character +2 <STRENGTH> this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Detective),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 2,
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
