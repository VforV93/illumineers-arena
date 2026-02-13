import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PetePirateScoundrel extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_ARI',
            internalName: 'pete_pirate scoundrel',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PILFER AND PLUNDER] Whenever you play an action that isn\'t a song, you may banish chosen item.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.player === context.source.owner &&
                    event.card.isAction() &&
                    !event.card.isSong()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
