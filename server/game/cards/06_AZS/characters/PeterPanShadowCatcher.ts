import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeterPanShadowCatcher extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '58_AZS',
            internalName: 'peter pan_shadow catcher',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GOTCHA!] During your turn, whenever a card is put into your inkwell, exert chosen opposing character.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
